import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { books } from '../books/registry';
import { CoverArt } from '../shared/cover-art';

@Component({
  selector: 'app-shelf',
  imports: [RouterLink, CoverArt],
  templateUrl: './shelf.html',
  styleUrl: './shelf.css',
})
export class Shelf {
  protected readonly books = books;
  protected readonly letters = [...'Boekie'];
}
