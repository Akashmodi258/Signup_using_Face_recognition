from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('register_api/', views.register_api),
    path('login_api/', views.login_api),
    path('logout_api/', views.logout_api),
    path('check_auth/', views.check_auth),
    path('dashboard_api/', views.dashboard_api),
    path('home_api/', views.home_api),
    path('edit_profile_api/', views.edit_profile_api),
    path('delete_account_api/', views.delete_account_api),
    path('my_posts_api/', views.my_posts_api),
    path('contact_api/', views.contact_us_api),
    path('about_api/', views.about_api),
    path('create_post_api/', views.create_post_api),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)