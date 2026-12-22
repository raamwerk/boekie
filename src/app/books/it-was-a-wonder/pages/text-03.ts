import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text03 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-03',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee haaien broekjes naaien"
      amazement="Dat die haaien naaien konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text03 {
  protected readonly art = text03;
}
