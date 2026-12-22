import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page06 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-06',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee slangen vangen de twee haaien met visnetjes. De haaien dragen de broekjes die ze zelf hebben genaaid." />`,
  styleUrl: '../book.css',
})
export class Page06 {
  protected readonly art = page06;
}
