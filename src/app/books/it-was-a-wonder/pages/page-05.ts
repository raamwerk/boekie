import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-05',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee wolven spelen midgetgolf: ze slaan allebei een bal naar de hole met de vlag." />`,
  styleUrl: '../book.css',
})
export class Page05 {
  protected readonly art = page05;
}
