const journal = new URL('./index.html', location.href);
journal.search = location.search;
journal.hash = location.hash || 'marine-life';
location.replace(journal.href);
