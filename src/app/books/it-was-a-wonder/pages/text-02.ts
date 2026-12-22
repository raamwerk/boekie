import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text02 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-02',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee koeien heggen snoeien"
      amazement="Dat die koeien snoeien konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text02 {
  protected readonly art = text02;
}
