import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page04 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-04',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee dassen wassen de twee beren, die plakkerig zijn van de broodjes, in een bad." />`,
  styleUrl: '../book.css',
})
export class Page04 {
  protected readonly art = page04;
}
