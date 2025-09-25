export interface OnBoardingSlide {
  color: string;
  title?: string;
  secondTitle?: string;
  subTitle?: string;
  image: string;
}

export interface Banner {
  image: string;
  url: string;
}

export interface VideoLesson {
  url: string;
  thumbnail: string;
  title: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  status: 'Read' | 'Unread';
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
}
