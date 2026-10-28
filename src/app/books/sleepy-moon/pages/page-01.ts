import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-page-01',
  template: `
    <img class="art" src="books/sleepy-moon/art/page-01.svg" alt="Een slapend dorpje in de nacht, met de maan hoog in de lucht." />
    <p class="text bottom">Het is nacht. Alle dieren slapen. Maar de maan is nog wakker.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}
