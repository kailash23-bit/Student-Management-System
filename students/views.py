from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Q, Count
from django.utils import timezone
from .models import Student, Course
from .forms import StudentForm, CourseForm

@login_required
def dashboard(request):
    total_students = Student.objects.count()
    active_students = Student.objects.filter(is_active=True).count()
    total_courses = Course.objects.count()
    
    # Calculate enrollments this month
    now = timezone.now()
    monthly_enrollments = Student.objects.filter(
        enrollment_date__year=now.year,
        enrollment_date__month=now.month
    ).count()

    recent_students = Student.objects.select_related('course').order_by('-created_at')[:5]

    context = {
        'total_students': total_students,
        'active_students': active_students,
        'total_courses': total_courses,
        'monthly_enrollments': monthly_enrollments,
        'recent_students': recent_students,
    }
    return render(request, 'students/dashboard.html', context)

@login_required
def student_list(request):
    query = request.GET.get('q', '')
    students_query = Student.objects.select_related('course').all()

    if query:
        students_query = students_query.filter(
            Q(first_name__icontains=query) |
            Q(last_name__icontains=query) |
            Q(email__icontains=query)
        )

    paginator = Paginator(students_query, 10)
    page_number = request.GET.get('page')
    students = paginator.get_page(page_number)

    context = {
        'students': students,
        'query': query,
    }
    return render(request, 'students/student_list.html', context)

@login_required
def student_detail(request, pk):
    student = get_object_or_404(Student, pk=pk)
    return render(request, 'students/student_detail.html', {'student': student})

@login_required
def student_create(request):
    if request.method == 'POST':
        form = StudentForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Student created successfully.')
            return redirect('students:student_list')
    else:
        form = StudentForm()
    
    return render(request, 'students/student_form.html', {'form': form, 'title': 'Add New Student'})

@login_required
def student_update(request, pk):
    student = get_object_or_404(Student, pk=pk)
    if request.method == 'POST':
        form = StudentForm(request.POST, request.FILES, instance=student)
        if form.is_valid():
            form.save()
            messages.success(request, 'Student updated successfully.')
            return redirect('students:student_list')
    else:
        form = StudentForm(instance=student)
    
    return render(request, 'students/student_form.html', {'form': form, 'title': 'Update Student', 'student': student})

@login_required
def student_delete(request, pk):
    student = get_object_or_404(Student, pk=pk)
    if request.method == 'POST':
        student.delete()
        messages.success(request, 'Student deleted successfully.')
        return redirect('students:student_list')
    return render(request, 'students/student_confirm_delete.html', {'student': student})

@login_required
def course_list(request):
    courses = Course.objects.annotate(student_count=Count('students'))
    return render(request, 'students/course_list.html', {'courses': courses})

@login_required
def course_create(request):
    if request.method == 'POST':
        form = CourseForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Course created successfully.')
            return redirect('students:course_list')
    else:
        form = CourseForm()
    
    return render(request, 'students/course_form.html', {'form': form, 'title': 'Add New Course'})

@login_required
def course_update(request, pk):
    course = get_object_or_404(Course, pk=pk)
    if request.method == 'POST':
        form = CourseForm(request.POST, instance=course)
        if form.is_valid():
            form.save()
            messages.success(request, 'Course updated successfully.')
            return redirect('students:course_list')
    else:
        form = CourseForm(instance=course)
    
    return render(request, 'students/course_form.html', {'form': form, 'title': 'Update Course', 'course': course})

@login_required
def course_delete(request, pk):
    course = get_object_or_404(Course, pk=pk)
    if request.method == 'POST':
        course.delete()
        messages.success(request, 'Course deleted successfully.')
        return redirect('students:course_list')
    return render(request, 'students/course_confirm_delete.html', {'course': course})
