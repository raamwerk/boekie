import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text04 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-04',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee dassen beren wassen"
      amazement="Dat die dassen wassen konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text04 {
  protected readonly art = text04;
}
