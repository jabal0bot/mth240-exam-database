#!/usr/bin/env python3
"""
File watcher hook that auto-generates SQL when JSON files change.
Usage: python3 watch-and-sync.py

Watches:
- Exam database/questions database - improved solutions.json -> generates SQL
- Exam database/patterns.json -> generates SQL

Install watchdog first: pip install watchdog
"""

import sys
import os
import time
from pathlib import Path

try:
    from watchdog.observers import Observer
    from watchdog.events import FileSystemEventHandler, FileModifiedEvent
except ImportError:
    print("Error: watchdog not installed. Run: pip install watchdog")
    sys.exit(1)

# Add parent to path for importing
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generate_sql_from_json import process_questions, process_patterns


class JSONFileHandler(FileSystemEventHandler):
    """Handle JSON file changes"""

    def __init__(self):
        self.last_modified = {}
        self.debounce_seconds = 1  # Debounce rapid changes

    def on_modified(self, event):
        if not isinstance(event, FileModifiedEvent):
            return

        filepath = event.src_path
        filename = os.path.basename(filepath)

        # Check if it's a JSON file we care about
        if not filename.endswith('.json'):
            return

        # Debounce
        current_time = time.time()
        if filepath in self.last_modified:
            if current_time - self.last_modified[filepath] < self.debounce_seconds:
                return

        self.last_modified[filepath] = current_time

        # Process based on file
        if 'questions' in filename.lower():
            print(f"\n[CHANGE DETECTED] {filename}")
            print("Generating SQL for questions...")
            output = process_questions(filepath)
            if output:
                print(f"SQL ready: {output}")
                print(f"To import: npx wrangler d1 execute testament-db --remote --file={output}")

        elif 'pattern' in filename.lower():
            print(f"\n[CHANGE DETECTED] {filename}")
            print("Generating SQL for patterns...")
            output = process_patterns(filepath)
            if output:
                print(f"SQL ready: {output}")
                print(f"To import: npx wrangler d1 execute testament-db --remote --file={output}")


def main():
    """Start watching files"""

    # Paths to watch
    base_dir = Path('/Users/muadhsambul/exam-prep-platform')
    watch_dirs = [
        base_dir / 'Exam database',
    ]

    event_handler = JSONFileHandler()
    observer = Observer()

    for watch_dir in watch_dirs:
        if watch_dir.exists():
            observer.schedule(event_handler, str(watch_dir), recursive=False)
            print(f"Watching: {watch_dir}")
        else:
            print(f"Warning: {watch_dir} does not exist, skipping")

    observer.start()
    print("\nFile watcher running. Press Ctrl+C to stop.")
    print("Edit your JSON files and SQL will auto-generate.\n")

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
        print("\nWatcher stopped.")

    observer.join()


if __name__ == "__main__":
    main()
