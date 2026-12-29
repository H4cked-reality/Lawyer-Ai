import json
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages  # <-- ADD THIS
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.db import IntegrityError, transaction
from .models import CustomUser, ChatSession, ChatMessage
from .ai_service import AIProviderError, TurkmenLawAI

# Initialize AI once
ai_assistant = TurkmenLawAI()

def register_view(request):
    if request.user.is_authenticated:
        return redirect('interface')
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')
        password2 = request.POST.get('password2')

        if password != password2:
            messages.error(request, 'Parollar gabat gelmeýär.')
            return render(request, 'login_signup.html', {'active_form': 'signup'})
        if CustomUser.objects.filter(username=username).exists():
            messages.error(request, 'Bu ulanyjy ady eýýäm Bar.')
            return render(request, 'login_signup.html', {'active_form': 'signup'})
        if CustomUser.objects.filter(email=email).exists():
            messages.error(request, 'Bu email adresi eýýäm hasaba alynan.')
            return render(request, 'login_signup.html', {'active_form': 'signup'})

        try:
            user = CustomUser.objects.create_user(username=username, email=email, password=password)
            login(request, user)
            return redirect('interface')
        except IntegrityError:
            messages.error(request, 'Hasap döredilende ýalňyşlyk ýüze çykdy. Gaýtadan synanyşyň.')
            return render(request, 'login_signup.html', {'active_form': 'signup'})
    return render(request, 'login_signup.html', {'active_form': 'signup'})

def login_view(request):
    if request.user.is_authenticated:
        return redirect('interface')
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return redirect('interface')
        else:
            messages.error(request, 'Ulanyjy ady ýa-da parol ýalňyş.')
            return render(request, 'login_signup.html', {'active_form': 'signin'})
    return render(request, 'login_signup.html', {'active_form': 'signin'})

def logout_view(request):
    logout(request)
    return redirect('login')



@login_required(login_url='/login/')  
def interface(request):
   return render(request, 'interface.html')



@login_required
def get_sessions(request):
    """List all chat sessions for the user"""
    sessions = request.user.chat_sessions.all()
    data = [{
        'id': s.id,
        'title': s.title,
        'created_at': s.created_at.isoformat(),
        'updated_at': s.updated_at.isoformat()
    } for s in sessions]
    return JsonResponse(data, safe=False)

@login_required
def get_session_messages(request, session_id):
    """Get all messages of a specific session"""
    try:
        session = ChatSession.objects.get(id=session_id, user=request.user)
    except ChatSession.DoesNotExist:
        return JsonResponse({'error': 'Session not found'}, status=404)

    messages = session.messages.all()
    data = [{
        'role': m.role,
        'content': m.content,
        'timestamp': m.timestamp.isoformat()
    } for m in messages]
    return JsonResponse(data, safe=False)

@login_required
@require_POST
def create_session(request):
    """Create a new empty chat session"""
    session = ChatSession.objects.create(user=request.user, title='New Chat')
    return JsonResponse({'id': session.id, 'title': session.title})

@login_required
@require_POST
def send_message(request, session_id):
  

    try:
        session = ChatSession.objects.get(id=session_id, user=request.user)
    except ChatSession.DoesNotExist:
        return JsonResponse({'error': 'Session not found'}, status=404)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON body'}, status=400)
    user_message = data.get('message', '').strip()
    if not user_message:
        return JsonResponse({'error': 'Empty message'}, status=400)

    language = data.get('language', 'tk')
    if language not in {'tk', 'ru', 'en'}:
        language = 'tk'
    is_first = not session.messages.exists()

    # Do not persist a user-only message if the upstream request fails.
    try:
        ai_response_text = ai_assistant.get_ai_response(user_message, language)
    except AIProviderError as error:
        return JsonResponse({'error': str(error)}, status=error.status_code)

    new_title = session.title
    if is_first and session.title == 'New Chat':
        new_title = ai_assistant.generate_title(user_message, language)
    with transaction.atomic():
        user_msg = ChatMessage.objects.create(session=session, role='user', content=user_message)
        assistant_msg = ChatMessage.objects.create(session=session, role='assistant', content=ai_response_text)
        session.title = new_title
        # Creating a ChatMessage does not update ChatSession.auto_now fields.
        session.save()

    # Prepare response data
    response_data = {
        'user_message': {
            'role': user_msg.role,
            'content': user_msg.content,
            'timestamp': user_msg.timestamp.isoformat()
        },
        'assistant_message': {
            'role': assistant_msg.role,
            'content': assistant_msg.content,
            'timestamp': assistant_msg.timestamp.isoformat()
        },
        'session': {
            'id': session.id,
            'title': session.title
        }
    }
    return JsonResponse(response_data)

@login_required
@require_POST
def delete_session(request, session_id):
    """Delete a chat session"""
    try:
        session = ChatSession.objects.get(id=session_id, user=request.user)
        session.delete()
        return JsonResponse({'status': 'ok'})
    except ChatSession.DoesNotExist:
        return JsonResponse({'error': 'Session not found'}, status=404)
