import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonLabel,
  IonItem,
  IonItemDivider,
  IonList,
  IonProgressBar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-landing',
  schemas: [ CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: 'landing.page.html',
  styleUrls: ['landing.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonLabel,
    IonItem,
    IonItemDivider,
    IonList,
    IonProgressBar,
  ],
})
export class LandingPage {
  constructor() {}

  ngAfterViewInit() {
  const swiper = document.querySelector('swiper-container') as any;
  if (swiper) {
    setTimeout(() => {
      swiper.swiper.slideTo(1, 400); // scroll slightly
      swiper.swiper.slideTo(0, 400); // return
    }, 500);
  }
}

}
