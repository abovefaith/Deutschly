import { Component, CUSTOM_ELEMENTS_SCHEMA, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OnBoardingSlide } from 'src/app/core/models/app.models';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: true,
  imports: [ CommonModule, FormsModule],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class OnboardingPage implements OnInit {
  @Input() slide!: OnBoardingSlide;


  constructor() { }

  ngOnInit() {
  }

}
