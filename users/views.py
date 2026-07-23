import face_recognition
import numpy as np
from io import BytesIO
from PIL import Image as PILImage

from django.contrib.auth import authenticate, get_user_model
from django.views.decorators.csrf import csrf_exempt

from rest_framework.decorators import api_view
from rest_framework.response import Response

from .forms import UserRegistrationForm, LoginForm, UserUpdateForm, PostForm, UserProfileUpdateForm
from .models import Post

User = get_user_model()

# 🔥 Simple in-memory store: token -> user_id
active_sessions = {}

import uuid

def get_user_from_request(request):
    token = request.headers.get('X-Auth-Token')
    if not token:
        return None
    user_id = active_sessions.get(token)
    if not user_id:
        return None
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None


@csrf_exempt
@api_view(['POST'])
def register_api(request):
    form = UserRegistrationForm(request.data, request.FILES)

    if form.is_valid():
        if 'profile_photo' not in request.FILES:
            return Response({"error": "Please upload a profile photo."}, status=400)

        profile_photo = request.FILES['profile_photo']

        if profile_photo.content_type not in ['image/jpeg', 'image/png', 'image/bmp']:
            return Response({"error": "Unsupported image format. Use JPEG, PNG, or BMP."}, status=400)

        try:
            img_data = BytesIO(profile_photo.read())
            image = PILImage.open(img_data).convert('RGB')
            image_np = np.array(image)
            new_user_encoding = face_recognition.face_encodings(image_np)[0]
        except IndexError:
            return Response({"error": "No face detected in the photo."}, status=400)
        except Exception as e:
            return Response({"error": f"Error processing image: {str(e)}"}, status=400)

        for user in User.objects.all():
            if user.profile_photo:
                try:
                    existing_image = face_recognition.load_image_file(user.profile_photo.path)
                    existing_encoding = face_recognition.face_encodings(existing_image)
                    if existing_encoding:
                        if face_recognition.compare_faces([existing_encoding[0]], new_user_encoding)[0]:
                            return Response({"error": "This face is already registered."}, status=400)
                except Exception:
                    continue

        user = form.save()
        token = str(uuid.uuid4())
        active_sessions[token] = user.id
        return Response({"message": "Registration successful!", "token": token}, status=201)

    return Response({"error": "Invalid data", "details": form.errors}, status=400)


@csrf_exempt
@api_view(['POST'])
def login_api(request):
    form = LoginForm(request, data=request.data)

    if form.is_valid():
        email = form.cleaned_data.get('username')
        password = form.cleaned_data.get('password')
        user = authenticate(request, email=email, password=password)

        if user is not None:
            token = str(uuid.uuid4())
            active_sessions[token] = user.id
            return Response({"message": "Login successful", "token": token})

        return Response({"error": "Invalid credentials"}, status=401)

    return Response({"error": "Invalid data", "details": form.errors}, status=400)


@csrf_exempt
@api_view(['POST'])
def logout_api(request):
    token = request.headers.get('X-Auth-Token')
    if token and token in active_sessions:
        del active_sessions[token]
    return Response({"message": "Logout successful"})


@csrf_exempt
@api_view(['GET'])
def check_auth(request):
    user = get_user_from_request(request)
    if user:
        return Response({"authenticated": True})
    return Response({"authenticated": False}, status=401)


@csrf_exempt
@api_view(['GET', 'POST', 'DELETE'])
def dashboard_api(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"error": "Not logged in"}, status=401)

    if request.method == 'GET':
        return Response({
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
        })
    elif request.method == 'POST':
        form = UserUpdateForm(request.data, request.FILES, instance=user)
        if form.is_valid():
            form.save()
            return Response({"message": "Profile updated!"})
        return Response({"error": "Invalid data", "details": form.errors}, status=400)
    elif request.method == 'DELETE':
        user.delete()
        return Response({"message": "Account deleted."})


@csrf_exempt
@api_view(['GET'])
def home_api(request):
    posts = Post.objects.all()
    data = []
    for post in posts:
        data.append({
            "id": post.id,
            "user": post.user.email if post.user else None,
            "caption": getattr(post, "caption", ""),
            "media_type": getattr(post, "media_type", None),
            "media_file": post.media_file.url if getattr(post, "media_file", None) else None,
            "created_at": str(post.created_at) if hasattr(post, "created_at") else None,
        })
    return Response(data)


@csrf_exempt
@api_view(['GET', 'POST'])
def edit_profile_api(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"error": "Not logged in"}, status=401)

    if request.method == 'GET':
        return Response({
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "profile_photo": user.profile_photo.url if user.profile_photo else None,
        })
    elif request.method == 'POST':
        form = UserProfileUpdateForm(request.data, request.FILES, instance=user)
        if form.is_valid():
            form.save()
            return Response({"message": "Profile updated!"})
        return Response({"error": "Invalid data", "details": form.errors}, status=400)


@csrf_exempt
@api_view(['DELETE'])
def delete_account_api(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"error": "Not logged in"}, status=401)
    user.delete()
    return Response({"message": "Account deleted."})


@csrf_exempt
@api_view(['POST'])
def create_post_api(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"error": "Not logged in"}, status=401)

    form = PostForm(request.data, request.FILES)
    if form.is_valid():
        post = form.save(commit=False)
        post.user = user
        post.save()
        return Response({"message": "Post created!"}, status=201)
    return Response({"error": "Invalid data", "details": form.errors}, status=400)


@csrf_exempt
@api_view(['GET'])
def my_posts_api(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"error": "Not logged in"}, status=401)

    posts = Post.objects.filter(user=user)
    data = []
    for post in posts:
        data.append({
            "id": post.id,
            "caption": post.caption,
            "media_type": post.media_type,
            "media_file": post.media_file.url if post.media_file else None,
            "created_at": str(post.created_at),
        })
    return Response(data)


@csrf_exempt
@api_view(['GET'])
def contact_us_api(request):
    return Response({"message": "Contact us page"})


@csrf_exempt
@api_view(['GET'])
def about_api(request):
    return Response({"message": "About page"})