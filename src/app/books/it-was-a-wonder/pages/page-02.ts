import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page02 } from '../art/baked';

@Component({
  selector: 'app-it-was-a-wonder-page-02',
  imports: [Art],
  template: `<app-art class="art" [art]="art" label="Twee koeien snoeien een heg met een heggenschaar." />`,
  styleUrl: '../book.css',
})
export class Page02 {
  protected readonly art = page02;
}
