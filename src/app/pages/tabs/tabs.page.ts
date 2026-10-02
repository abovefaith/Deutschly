import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { flash, flashOutline, home, homeOutline, library, libraryOutline, person, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home">
          <ion-icon name="home-outline"></ion-icon>
          <ion-label>Home</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="courses">
          <ion-icon name="library-outline"></ion-icon>
          <ion-label>Courses</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="practice">
          <ion-icon name="flash-outline"></ion-icon>
          <ion-label>Practice</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile">
          <ion-icon name="person-outline"></ion-icon>
          <ion-label>Profile</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    ion-tab-bar { --border: 1px solid rgba(var(--ion-color-medium-rgb), 0.15); }
    ion-tab-button { --color-selected: var(--ion-color-primary); }
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ homeOutline, home, libraryOutline, library, flashOutline, flash, personOutline, person });
  }
}
