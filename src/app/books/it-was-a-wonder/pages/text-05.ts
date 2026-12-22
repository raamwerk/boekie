import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text05 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-05',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee wolven midgetgolfen"
      amazement="Dat die wolven golfen konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text05 {
  protected readonly art = text05;
}
