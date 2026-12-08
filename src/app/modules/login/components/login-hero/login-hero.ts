import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-login-hero',
  imports: [],
  templateUrl: './login-hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'contents',
  },
})
export class LoginHero {}
