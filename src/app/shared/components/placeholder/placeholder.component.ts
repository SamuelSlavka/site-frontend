import { Observable } from 'rxjs';
import { Component, Input } from '@angular/core';
import { NgStyle, AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-placeholder',
    templateUrl: './placeholder.component.html',
    styleUrls: ['./placeholder.component.css'],
    imports: [NgStyle, AsyncPipe]
})
export class PlaceholderComponent {
  @Input() loading!: Observable<boolean>;
  @Input() count = 4;
  @Input() height = 3.5;
}
