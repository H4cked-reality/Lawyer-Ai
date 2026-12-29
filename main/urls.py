from django.urls import path
from . import api_views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # Django is API-only. The Expo app provides both the web and mobile UI.
    path('', api_views.health, name='health'),

    # ---------- Mobile API (JWT-based) ----------
    path('api/mobile/register/', api_views.register_api, name='mobile_register'),
    path('api/mobile/login/', api_views.login_api, name='mobile_login'),
    path('api/mobile/logout/', api_views.logout_api, name='mobile_logout'),
    path('api/mobile/sessions/', api_views.SessionListView.as_view(), name='mobile_sessions'),
    path('api/mobile/sessions/<int:session_id>/', api_views.SessionDetailView.as_view(), name='mobile_session_detail'),
    path('api/mobile/sessions/<int:session_id>/send/', api_views.SendMessageView.as_view(), name='mobile_send_message'),

    # ---------- JWT Token Endpoints ----------
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
