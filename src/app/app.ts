import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  signal,
  viewChild,
} from '@angular/core';

// Change these to personalise the page
const CALL_TIME = new Date('2026-12-31T23:58:00+02:00'); // Cairo time
const NEW_YEAR_TIME = new Date('2027-01-01T00:00:00+02:00'); // Cairo time

@Component({
  selector: 'app-root',
  template: `
    <main>
      <div class="heart" aria-hidden="true">{{ accepted() ? '🥰' : '💌' }}</div>
      @if (!accepted()) {
        <h1>Will you end the year with me?</h1>
        <h2>Sorry we must complete our plot twist of this month</h2>
        <p>Let’s take a break from exams and the distance—video call at {{ when }}.</p>
        <p class="distance">243 km · 3 hr 33 min apart</p>
        <div class="buttons">
          <button #yes class="yes" (click)="accepted.set(true)">Yes, I’ll be there</button>
          <button
            #no
            class="no"
            tabindex="-1"
            [class.running]="pos()"
            [style.left.px]="pos()?.x"
            [style.top.px]="pos()?.y"
            (pointerenter)="run($event)"
            (pointerdown)="run($event)"
            (click)="run($event)"
          >
            No
          </button>
        </div>
        @if (tries() > 0) {
          <p class="tease">{{ tease() }}</p>
        }
      } @else {
        @if (newYearStarted()) {
          <h1>Happy New Year, Habebty!</h1>
          <p>You said yes! 2027 starts with us together.</p>
          <p>And I’m right here with you.</p>
        } @else if (callStarted()) {
          <h1>It’s time. Call me!</h1>
          <p class="call-started">Call started ❤️</p>
          <p>Counting down to 2027 together:</p>
          <p class="tiny-count" role="timer">{{ newYearCountdown() }}</p>
        } @else {
          <h1>El le3ba el helwa yet2al aaleha helwa maalsh</h1>
          <p>{{ when }}.I’m waiting for your video showing your full reaction.</p>
          <p class="count" role="timer">{{ countdown() }}</p>
        }
        <button class="no" (click)="back()">Back</button>
      }
      <audio
        #music
        (ended)="playNextTrack()"
        preload="metadata"
      ></audio>
      <div class="music-player">
        <img
          class="music-cover"
          [src]="tracks[activeTrack()].cover"
          [alt]="tracks[activeTrack()].title + ' cover art'"
        />
        <div class="track-info">
          <select
            class="track-select"
            aria-label="Choose a song"
            [value]="activeTrack()"
            (change)="selectTrack($event)"
          >
            <option value="0">Baklem El Amar</option>
            <option value="1">3ayzani A2ool Eh</option>
            <option value="2">Baachak Omek</option>
            <option value="3">Elly Malaksh Feh</option>
          </select>
          <span>{{ musicPlaying() ? 'Now playing' : 'Background song' }}</span>
        </div>
        <button
          class="music-toggle"
          type="button"
          [attr.aria-pressed]="musicPlaying()"
          [attr.aria-label]="musicPlaying() ? 'Pause song' : 'Play song'"
          (click)="toggleMusic()"
        >
          {{ musicPlaying() ? '❚❚' : '▶' }}
        </button>
      </div>
      <div class="runner">
        <span class="bubble">Don’t forget to bring me with you!</span>
        <img class="blossom-gif" src="/blossom-blossom-powerpuff-girls.gif" alt="Blossom flying" />
      </div>
      <div class="runner left">
        <span class="bubble">Don’t forget to bring me with you!</span>
        <img class="blossom-gif" src="/blossom-blossom-powerpuff-girls.gif" alt="Blossom flying" />
      </div>
    </main>
  `,
  styles: `
    main {
      min-height: 100vh;
      min-height: 100svh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 1.5rem;
      text-align: center;
    }
    .heart {
      font-size: 4.5rem;
    }
    h1 {
      margin: 0;
      font-size: clamp(2rem, 7vw, 3.5rem);
      line-height: 1.15;
      max-width: 14ch;
    }
    p {
      margin: 0;
      max-width: 34ch;
      font-size: 1.15rem;
      line-height: 1.5;
    }
    .buttons {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
      min-height: 3.5rem;
    }
    button {
      font: inherit;
      font-weight: 800;
      font-size: 1.1rem;
      padding: 0.85rem 1.6rem;
      border-radius: 99px;
      border: 2px solid #ff6f91;
      cursor: pointer;
    }
    .yes {
      background: #ff6f91;
      color: #24113a;
    }
    .music-player {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 20;
      display: flex;
      align-items: center;
      gap: 0.9rem;
      min-width: 310px;
      max-width: calc(100vw - 2rem);
      padding: 0.65rem 0.8rem 0.65rem 0.65rem;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 14px;
      background: rgba(25, 20, 32, 0.94);
      color: #fff;
      text-align: left;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
    }
    .music-cover {
      width: 68px;
      height: 68px;
      flex: 0 0 68px;
      border-radius: 8px;
      object-fit: cover;
    }
    .track-info {
      display: grid;
      gap: 0.15rem;
      min-width: 0;
      flex: 1;
      font-size: 1rem;
    }
    .track-select {
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: #fff;
      font: inherit;
      font-weight: 800;
      text-align: left;
      cursor: pointer;
    }
    .track-select option {
      background: #191420;
      color: #fff;
    }
    .track-info span {
      color: #b9b4bd;
      font-size: 0.85rem;
    }
    .music-toggle {
      width: 48px;
      height: 48px;
      flex: 0 0 48px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: #1ed760;
      color: #101010;
      font-size: 0.95rem;
      line-height: 1;
    }
    .yes:focus-visible {
      outline: 3px solid #fff;
      outline-offset: 3px;
    }
    .no {
      background: transparent;
      color: #fff;
      touch-action: none;
      user-select: none;
    }
    .running {
      position: absolute;
      transition:
        left 0.15s,
        top 0.15s;
    }
    .tease {
      color: #ffb3c4;
    }
    .count {
      font-size: 2rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .tiny-count {
      margin-top: -0.5rem;
      font-size: 1.1rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      animation: timer-pulse 1.8s ease-in-out infinite;
    }
    .call-started {
      color: #ffb3c4;
      font-weight: 800;
    }
    .runner {
      position: fixed;
      right: 1rem;
      top: -14rem;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
      animation: run-down 7s linear infinite;
    }
    .bubble {
      background: #fff;
      color: #24113a;
      padding: 0.5rem 0.8rem;
      border-radius: 1rem;
      max-width: 11rem;
      font-weight: 800;
    }
    .runner.left {
      right: auto;
      left: 1rem;
      align-items: flex-start;
    }
    .blossom-gif {
      width: 120px;
      height: 150px;
      object-fit: cover;
      object-position: left top;
      filter: drop-shadow(0 8px 12px rgba(0, 0, 0, 0.35));
    }
    .runner.left .blossom-gif {
      transform: scaleX(-1);
    }
    .leg {
      transform-origin: 50px 85px;
      animation: step 0.3s ease-in-out infinite alternate;
    }
    .leg.two {
      animation-direction: alternate-reverse;
    }
    @keyframes step {
      from {
        transform: rotate(-18deg);
      }
      to {
        transform: rotate(18deg);
      }
    }
    @keyframes run-down {
      to {
        top: 100vh;
      }
    }
    @keyframes timer-pulse {
      50% {
        transform: scale(1.08);
        color: #ffb3c4;
      }
    }
    @media (max-width: 600px) {
      main {
        justify-content: flex-start;
        gap: 0.8rem;
        padding: 8.5rem 1rem 2rem;
      }
      .heart {
        font-size: 3.5rem;
      }
      h1 {
        font-size: clamp(1.8rem, 9vw, 2.6rem);
      }
      h2 {
        font-size: 1.2rem;
        margin: 0;
      }
      p {
        font-size: 1rem;
      }
      .buttons {
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.75rem;
      }
      button {
        font-size: 1rem;
        padding: 0.75rem 1.2rem;
      }
      .music-player {
        top: 0.65rem;
        right: 0.65rem;
        left: 0.65rem;
        width: auto;
        min-width: 0;
        max-width: none;
        gap: 0.65rem;
        padding: 0.5rem 0.65rem;
      }
      .music-cover {
        width: 52px;
        height: 52px;
        flex-basis: 52px;
      }
      .track-info {
        font-size: 0.9rem;
      }
      .track-info span {
        font-size: 0.75rem;
      }
      .music-toggle {
        width: 42px;
        height: 42px;
        flex-basis: 42px;
      }
      .runner {
        right: 0.25rem;
      }
      .runner.left {
        left: 0.25rem;
      }
      .blossom-gif {
        width: 80px;
        height: 100px;
      }
    }
    @media (max-width: 360px) {
      main {
        padding-right: 0.75rem;
        padding-left: 0.75rem;
      }
      .music-cover {
        width: 44px;
        height: 44px;
        flex-basis: 44px;
      }
      .music-toggle {
        width: 38px;
        height: 38px;
        flex-basis: 38px;
      }
      .track-select {
        font-size: 0.85rem;
      }
    }
  `,
})
export class App implements OnDestroy {
  private noButton = viewChild<ElementRef<HTMLButtonElement>>('no');
  private yesButton = viewChild<ElementRef<HTMLButtonElement>>('yes');
  private music = viewChild<ElementRef<HTMLAudioElement>>('music');
  readonly tracks = [
    { title: 'Baklem El Amar', src: '/baklem-el-amar.mp3', cover: '/music-cover.jpg' },
    { title: '3ayzani A2ool Eh', src: '/3ayzani-a2ool-eh.mp3', cover: '/3ayzani-cover.jpg' },
    { title: 'Baachak Omek', src: '/baachak-omek.mp3', cover: '/baachak-omek-cover.jpg' },
    {
      title: 'Elly Malaksh Feh',
      src: '/elli-malaksh-feeh.mp3',
      cover: '/elli-malaksh-feeh-cover.jpg',
    },
  ];
  activeTrack = signal(0);
  private lines = [
    'Ana masry w bashg3k mn b3eed',
    'No option two ma enty aarfa',
    'Egry wraha ya habebty',
    'Ensyy fokek ya farouhh',
    'E3mly sho ma bdek sho ma enty aayza msh bmzagk',
  ];
  private messageIndex = signal(0);
  private lastMessageChange = Date.now();

  accepted = signal(false);
  tries = signal(0);
  pos = signal<{ x: number; y: number } | null>(null);
  now = signal(Date.now());

  when = CALL_TIME.toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
  tease = computed(() => this.lines[this.messageIndex()]);
  private readonly callPreview =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('callPreview');
  private readonly callPreviewStartedAt = Date.now();
  callStarted = computed(() => this.now() >= CALL_TIME.getTime() || this.callPreview);
  newYearStarted = computed(
    () =>
      (this.callPreview
        ? this.now() - this.callPreviewStartedAt >= 120_000
        : this.now() >= NEW_YEAR_TIME.getTime()) ||
      (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('newYearPreview')),
  );
  newYearCountdown = computed(() => {
    const seconds = this.callPreview
      ? Math.max(0, 120 - Math.floor((this.now() - this.callPreviewStartedAt) / 1000))
      : Math.max(0, Math.ceil((NEW_YEAR_TIME.getTime() - this.now()) / 1000));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  });
  countdown = computed(() => {
    const s = Math.floor((CALL_TIME.getTime() - this.now()) / 1000);
    if (s <= 0) return 'It’s time. Call me!';
    const d = Math.floor(s / 86400),
      h = Math.floor(s / 3600) % 24,
      m = Math.floor(s / 60) % 60;
    return `${d}d ${h}h ${m}m ${s % 60}s`;
  });

  musicPlaying = signal(false);

  selectTrack(event: Event) {
    const audio = this.music()?.nativeElement;
    audio?.pause();
    this.musicPlaying.set(false);
    const index = Number((event.target as HTMLSelectElement).value);
    this.activeTrack.set(index);
    this.loadTrack(index, audio);
  }

  async playNextTrack() {
    const next = (this.activeTrack() + 1) % this.tracks.length;
    this.activeTrack.set(next);

    const audio = this.music()?.nativeElement;
    if (!audio) return;

    this.loadTrack(next, audio);
    try {
      await audio.play();
      this.musicPlaying.set(true);
    } catch {
      this.musicPlaying.set(false);
    }
  }

  async toggleMusic() {
    const audio = this.music()?.nativeElement;
    if (!audio) return;

    if (audio.paused) {
      this.loadTrack(this.activeTrack(), audio);
      try {
        await audio.play();
        this.musicPlaying.set(true);
      } catch {
        this.musicPlaying.set(false);
      }
    } else {
      audio.pause();
      this.musicPlaying.set(false);
    }
  }

  private loadTrack(index: number, audio?: HTMLAudioElement) {
    if (!audio) return;
    const src = this.tracks[index].src;
    if (audio.getAttribute('src') !== src) {
      audio.src = src;
      audio.load();
    }
  }

  back() {
    this.accepted.set(false);
    this.tries.set(0);
    this.pos.set(null);
  }

  private timer = setInterval(() => this.now.set(Date.now()), 1000);
  ngOnDestroy() {
    clearInterval(this.timer);
  }

  @HostListener('window:pointermove', ['$event'])
  near(e: PointerEvent) {
    const r = this.noButton()?.nativeElement.getBoundingClientRect();
    if (r && Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < 90)
      this.run(e);
  }

  @HostListener('window:resize')
  resetNoPosition() {
    this.pos.set(null);
  }

  run(e: MouseEvent) {
    e.preventDefault();
    const now = Date.now();
    if (now - this.lastMessageChange >= 2000) {
      this.messageIndex.update((i) => (i + 1) % this.lines.length);
      this.lastMessageChange = now;
    }
    const el = this.noButton()!.nativeElement;
    const maxX = Math.max(16, window.innerWidth - el.offsetWidth - 16);
    const maxY = Math.max(16, window.innerHeight - el.offsetHeight - 16);
    const yesRect = this.yesButton()?.nativeElement.getBoundingClientRect();
    const avoidsYes = (x: number, y: number) => {
      if (!yesRect) return true;
      const gap = 12;
      return (
        x + el.offsetWidth + gap <= yesRect.left ||
        x >= yesRect.right + gap ||
        y + el.offsetHeight + gap <= yesRect.top ||
        y >= yesRect.bottom + gap
      );
    };
    let x = 16;
    let y = 16;
    let found = false;
    for (let i = 0; i < 30; i++) {
      x = 16 + Math.random() * (maxX - 16);
      y = 16 + Math.random() * (maxY - 16);
      if (avoidsYes(x, y) && Math.hypot(x - e.clientX, y - e.clientY) > 180) {
        found = true;
        break;
      }
    }
    if (!found) {
      for (let candidateY = 16; candidateY <= maxY && !found; candidateY += 12) {
        for (let candidateX = 16; candidateX <= maxX; candidateX += 12) {
          if (avoidsYes(candidateX, candidateY)) {
            x = candidateX;
            y = candidateY;
            found = true;
            break;
          }
        }
      }
    }
    if (found) this.pos.set({ x, y });
    this.tries.update((n) => n + 1);
  }
}
