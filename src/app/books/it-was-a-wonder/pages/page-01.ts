import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-01',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee beren zitten naast elkaar aan een tafel en smeren broodjes." />`,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}
