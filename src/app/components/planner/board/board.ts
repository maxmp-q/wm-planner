import {Component, computed, inject, signal, ChangeDetectionStrategy} from '@angular/core';
import {Card} from './card/card';
import {CardDto} from '../../../interfaces/interfaces';
import { FormsModule, ReactiveFormsModule} from '@angular/forms';
import {CardState} from '../../../store/cardState';
import {ToasterState} from '../../../store/toaster';

@Component({
  selector: 'app-board',
  imports: [
    Card,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './board.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './board.scss',
})
export class Board {
  state = inject(CardState);
  toaster = inject(ToasterState);

  cards = computed(() => this.state.cards());
  sortedCards = computed(() =>
    [...(this.cards() ?? [])].sort((a, b) => a.id - b.id)
  );

  showAdd = signal<boolean>(false);
  cardTitle = signal<string>('');

  submitForm(){
    const title = this.cardTitle();
    const cards = this.cards();

    if(title){
      const cardID = Math.max(0, ...cards.map(t => t.id)) + 1;
      const card: CardDto = {
        title: title,
        id: cardID,
        timeSlots: []
      }

      try{
        this.state.addCard(card);
        this.toaster.show(`Karte ${card.title} wurde erfolgreich hinzugefügt.`);
      } catch {
        this.toaster.show(`Fehler beim Hinzufügen der Karte ${card.title}.`);
      }
    } else {
      this.toaster.show(`Fehler beim Hinzufügen der Karte`);
    }
    this.showAdd.set(!this.showAdd());
  }

  addCard(){
    this.showAdd.set(!this.showAdd());
  }
}
