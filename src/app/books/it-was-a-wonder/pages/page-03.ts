import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page03 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-03',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee haaien naaien broekjes." />`,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly art = page03;
}
