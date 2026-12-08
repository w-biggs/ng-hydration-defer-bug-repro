import { Component, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ChildComponent } from './child';

@Component({
  selector: 'app-root',
  imports: [ChildComponent, NgTemplateOutlet],
  templateUrl: './app.html',
})
export class App {
  show = signal(true);
  outside = viewChild('outside');
}
