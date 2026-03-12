import { Component } from '@angular/core';

@Component({
  selector: 'app-student-info',
  standalone: true,
  imports: [],
  templateUrl: './student-info.component.html',
  styleUrl: './student-info.component.css'
})
export class StudentInfoComponent {
  studentId   = 'K234111391';
  studentName = 'Lê Đoàn Quốc Khánh';
  courseName  = 'Web Application Development';
  className   = 'K234111E';
  profileImg  = '/assets/student-card.jpg';
}

