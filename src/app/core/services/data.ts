import { Injectable } from '@angular/core';
import { OnBoardingSlide, Banner, VideoLesson, NotificationItem, FAQItem } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class DataService {

  getOnboardingSlides(): OnBoardingSlide[] {
    return [
      { color: '#40E0D0', title: 'Explore', secondTitle: 'Our Community', subTitle: 'Find the perfect course...', image: 'assets/images/onboarding/1.png' },
      { color: '#A7F893', title: 'Set Your', secondTitle: 'Own Goal', subTitle: 'Personalize your study plan...', image: 'assets/images/onboarding/2.png' },
      { color: '#FFC0CB', title: 'Complete full', secondTitle: 'Course', subTitle: 'Achieve certification...', image: 'assets/images/onboarding/3.png' },
    ];
  }

  getBanners(): Banner[] { return [ /* ... */ ]; }
  getVideoLessons(): VideoLesson[] { return [ /* ... */ ]; }
  getNotifications(): NotificationItem[] { return [ /* ... */ ]; }
  getFAQ(): FAQItem[] { return [ /* ... */ ]; }
}
