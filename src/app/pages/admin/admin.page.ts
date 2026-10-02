import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, addCircleOutline, eyeOutline, layersOutline, trashOutline } from 'ionicons/icons';
import {
  AdminStats,
  AdminUser,
  Course,
  CourseDetail,
  CourseInput,
  LEVELS,
  LessonInput,
} from '../../core/models/api.models';
import { AdminService } from '../../core/services/admin.service';
import { LearningService } from '../../core/services/learning.service';
import { Toaster, errorMessage } from '../../core/utils/ui';

type Tab = 'overview' | 'courses' | 'users';

interface QuestionDraft {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const IMAGES = [
  'assets/images/german-a1.webp',
  'assets/images/german-a2.webp',
  'assets/images/german-grammar.webp',
  'assets/images/german-conversation.webp',
  'assets/images/german-business.webp',
  'assets/images/german-culture.webp',
];

const emptyCourse = (): CourseInput => ({
  title: '',
  description: '',
  level: 'A1',
  category: '',
  image: IMAGES[0],
  instructor: '',
  isPublished: false,
});

const emptyQuestion = (): QuestionDraft => ({ prompt: '', options: ['', '', '', ''], answerIndex: 0, explanation: '' });

const emptyLesson = () => ({
  title: '',
  summary: '',
  content: '',
  videoUrl: '',
  durationMinutes: 10,
  xpReward: 20,
  vocabulary: '',
  questions: [] as QuestionDraft[],
});

@Component({
  selector: 'app-admin',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardContent,
    IonList,
    IonItem,
    IonNote,
    IonBadge,
    IonToggle,
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton,
    IonModal,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
  ],
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
})
export class AdminPage {
  private readonly admin = inject(AdminService);
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);
  private readonly alerts = inject(AlertController);

  readonly levels = LEVELS;
  readonly images = IMAGES;
  readonly tab = signal<Tab>('overview');
  readonly stats = signal<AdminStats | null>(null);
  readonly courses = signal<Course[]>([]);
  readonly users = signal<AdminUser[]>([]);

  readonly courseModalOpen = signal(false);
  courseDraft: CourseInput = emptyCourse();

  readonly lessonCourse = signal<CourseDetail | null>(null);
  lessonDraft = emptyLesson();
  readonly saving = signal(false);

  constructor() {
    addIcons({ add, trashOutline, eyeOutline, layersOutline, addCircleOutline });
  }

  ionViewWillEnter() {
    void this.load();
  }

  async load() {
    try {
      const [stats, courses, users] = await Promise.all([this.admin.stats(), this.admin.courses(), this.admin.users()]);
      this.stats.set(stats);
      this.courses.set(courses);
      this.users.set(users);
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  // ----- Courses -----

  openNewCourse() {
    this.courseDraft = emptyCourse();
    this.courseModalOpen.set(true);
  }

  async saveCourse() {
    this.saving.set(true);
    try {
      await this.admin.createCourse(this.courseDraft);
      this.courseModalOpen.set(false);
      await this.toaster.show('Course created. Add some lessons, then publish it.', 'success');
      await this.load();
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.saving.set(false);
    }
  }

  async togglePublished(course: Course, isPublished: boolean) {
    try {
      await this.admin.updateCourse(course.id, { isPublished });
      this.courses.update((list) => list.map((c) => (c.id === course.id ? { ...c, isPublished } : c)));
      await this.toaster.show(isPublished ? 'Course published' : 'Course moved to drafts');
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  async deleteCourse(course: Course) {
    const alert = await this.alerts.create({
      header: 'Delete course?',
      message: `"${course.title}" and all of its lessons, enrollments and reviews will be removed permanently.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.admin
              .deleteCourse(course.id)
              .then(() => this.load())
              .catch((err) => this.toaster.error(err));
          },
        },
      ],
    });
    await alert.present();
  }

  // ----- Lessons -----

  async openLessons(course: Course) {
    try {
      this.lessonDraft = emptyLesson();
      this.lessonCourse.set(await this.learning.course(course.id));
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  addQuestion() {
    this.lessonDraft.questions.push(emptyQuestion());
  }

  removeQuestion(index: number) {
    this.lessonDraft.questions.splice(index, 1);
  }

  /** Parses "der Hund = the dog = Der Hund bellt." lines into vocabulary items. */
  private parseVocabulary(text: string): LessonInput['vocabulary'] {
    return text
      .split('\n')
      .map((line) => line.split('=').map((part) => part.trim()))
      .filter(([german, english]) => german && english)
      .map(([german, english, example]) => ({ german, english, example: example || null }));
  }

  async saveLesson() {
    const course = this.lessonCourse();
    if (!course) return;
    const d = this.lessonDraft;
    const input: LessonInput = {
      title: d.title,
      summary: d.summary,
      content: d.content,
      videoUrl: d.videoUrl.trim() || null,
      durationMinutes: Number(d.durationMinutes),
      xpReward: Number(d.xpReward),
      vocabulary: this.parseVocabulary(d.vocabulary),
      questions: d.questions.map((q) => ({
        prompt: q.prompt,
        options: q.options.map((o) => o.trim()).filter(Boolean),
        answerIndex: Number(q.answerIndex),
        explanation: q.explanation,
      })),
    };
    this.saving.set(true);
    try {
      await this.admin.addLesson(course.id, input);
      await this.toaster.show('Lesson added', 'success');
      this.lessonDraft = emptyLesson();
      this.lessonCourse.set(await this.learning.course(course.id));
      await this.load();
    } catch (err) {
      await this.toaster.show(errorMessage(err), 'danger', 4000);
    } finally {
      this.saving.set(false);
    }
  }

  async deleteLesson(lessonId: number) {
    const course = this.lessonCourse();
    if (!course) return;
    try {
      await this.admin.deleteLesson(lessonId);
      this.lessonCourse.set(await this.learning.course(course.id));
      await this.load();
    } catch (err) {
      await this.toaster.error(err);
    }
  }

}
