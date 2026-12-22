import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text06 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-06',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee slangen haaien vangen"
      amazement="Dat die slangen vangen konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text06 {
  protected readonly art = text06;
}
