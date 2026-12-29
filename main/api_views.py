import json
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CustomUser, ChatSession, ChatMessage
from .serializers import UserSerializer, ChatSessionSerializer, ChatMessageSerializer
from .ai_service import AIProviderError, TurkmenLawAI

# Initialize AI once
ai_assistant = TurkmenLawAI()


@api_view(['GET'])
@permission_classes([AllowAny])
def health(request):
    """Small unauthenticated endpoint used by the Expo client and local launcher."""
    return Response({'status': 'ok', 'service': 'lawyer-ai-api'})

# ---------- Authentication Endpoints ----------
@api_view(['POST'])
@permission_classes([AllowAny])
def register_api(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    password2 = request.data.get('password2')

    if not username or not email or not password:
        return Response({'error': 'All fields are required.'}, status=status.HTTP_400_BAD_REQUEST)
    if password != password2:
        return Response({'error': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)
    if CustomUser.objects.filter(username=username).exists():
        return Response({'error': 'Username already taken.'}, status=status.HTTP_400_BAD_REQUEST)
    if CustomUser.objects.filter(email=email).exists():
        return Response({'error': 'Email already registered.'}, status=status.HTTP_400_BAD_REQUEST)

    user = CustomUser.objects.create_user(username=username, email=email, password=password)
    refresh = RefreshToken.for_user(user)
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': UserSerializer(user).data
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    username = request.data.get('username')
    password = request.data.get('password')
    if not username or not password:
        return Response({'error': 'Username and password required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(username=username, password=password)
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        })
    return Response({'error': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
def logout_api(request):
    # Optionally blacklist the refresh token (requires blacklist app)
    return Response({'message': 'Successfully logged out.'})

# ---------- Chat Session Endpoints ----------
class SessionListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """List all sessions for the authenticated user."""
        sessions = request.user.chat_sessions.all()
        serializer = ChatSessionSerializer(sessions, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new empty session."""
        session = ChatSession.objects.create(user=request.user, title='New Chat')
        serializer = ChatSessionSerializer(session)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class SessionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, session_id, user):
        try:
            return ChatSession.objects.get(id=session_id, user=user)
        except ChatSession.DoesNotExist:
            return None

    def get(self, request, session_id):
        """Retrieve a specific session with all its messages."""
        session = self.get_object(session_id, request.user)
        if not session:
            return Response({'error': 'Session not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ChatSessionSerializer(session)
        return Response(serializer.data)

    def delete(self, request, session_id):
        """Delete a session."""
        session = self.get_object(session_id, request.user)
        if not session:
            return Response({'error': 'Session not found.'}, status=status.HTTP_404_NOT_FOUND)
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class SendMessageView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        """Send a message in a session and get AI response."""
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
        except ChatSession.DoesNotExist:
            return Response({'error': 'Session not found.'}, status=status.HTTP_404_NOT_FOUND)

        user_message = request.data.get('message', '').strip()
        if not user_message:
            return Response({'error': 'Message cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        language = request.data.get('language', 'tk')
        if language not in {'tk', 'ru', 'en'}:
            language = 'tk'
        is_first = not session.messages.exists()

        # Call the provider before saving either message so a failed request can be retried cleanly.
        try:
            ai_response_text = ai_assistant.get_ai_response(user_message, language)
        except AIProviderError as error:
            return Response({'error': str(error)}, status=error.status_code)

        new_title = session.title
        if is_first and session.title == 'New Chat':
            new_title = ai_assistant.generate_title(user_message, language)

        with transaction.atomic():
            user_msg = ChatMessage.objects.create(session=session, role='user', content=user_message)
            assistant_msg = ChatMessage.objects.create(session=session, role='assistant', content=ai_response_text)
            session.title = new_title
            session.save()

        # Prepare response
        response_data = {
            'user_message': ChatMessageSerializer(user_msg).data,
            'assistant_message': ChatMessageSerializer(assistant_msg).data,
            'session': ChatSessionSerializer(session).data
        }
        return Response(response_data)
