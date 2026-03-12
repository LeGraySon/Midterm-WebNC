import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StudentInfoComponent } from './components/student-info/student-info.component';
import { MenuComponent }        from './components/menu/menu.component';
import { LoginBarComponent }    from './components/login-bar/login-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, StudentInfoComponent, MenuComponent, LoginBarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Mickey Store';
}
