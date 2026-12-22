import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text01 } from '../art/baked';
import { Verse } from './verse';

@Component({
  selector: 'app-it-was-a-wonder-text-01',
  imports: [Art, Verse],
  template: `
    <app-art class="art" [art]="art" />
    <app-it-was-a-wonder-verse
      opening="Ik zag twee beren broodjes smeren"
      amazement="Dat die beren smeren konden"
    />
  `,
  styleUrl: '../book.css',
})
export class Text01 {
  protected readonly art = text01;
}
