import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-05',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Het kind wijst blij naar een klein groen plantje dat uit de grond komt." />
    <p class="text top"><span class="big">Kijk!</span> Een groen blaadje!</p>
  `,
  styleUrl: '../book.css',
})
export class Page05 {
  protected readonly art = page05;
}
