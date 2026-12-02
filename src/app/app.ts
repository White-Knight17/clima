import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import Lenis from 'lenis';
import { gsap } from 'gsap';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  private lenis: Lenis | null = null;
  private tickerCallback: ((time: number) => void) | null = null;

  ngOnInit(): void {
    this.initLenis();
  }

  ngOnDestroy(): void {
    this.destroyLenis();
  }

  private initLenis(): void {
    this.lenis = new Lenis({
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    this.tickerCallback = (time: number) => {
      this.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(this.tickerCallback);
  }

  private destroyLenis(): void {
    if (this.tickerCallback) {
      gsap.ticker.remove(this.tickerCallback);
      this.tickerCallback = null;
    }

    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }
}
