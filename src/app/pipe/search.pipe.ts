import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe: filters a table by a search term.
 *
 * It is applied after the async pipe so the list keeps its reactive source:
 *   *ngFor="let d of doctors$ | async | search:searchTerm:['firstName','lastName','email']"
 *
 * `keys` limits the search to the given properties (otherwise the whole row is
 * compared). The pipe is impure because the source array is replaced whenever
 * the service pushes a new one and because the user types on every keystroke.
 */
@Pipe({ name: 'search', pure: false })
export class SearchPipe implements PipeTransform {
  transform(rows: any[] | null | undefined, term?: string, keys?: string[]): any[] {
    if (!rows) {
      return [];
    }

    const query = (term ?? '').trim().toLowerCase();
    if (!query) {
      return rows;
    }

    if (keys && keys.length > 0) {
      return rows.filter((row) =>
        keys.some((key) => String(row?.[key] ?? '').toLowerCase().includes(query))
      );
    }

    return rows.filter((row) => JSON.stringify(row ?? '').toLowerCase().includes(query));
  }
}
