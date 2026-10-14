<?php

use Illuminate\Support\Facades\Schedule;

// Pick up new and changed projects from the RERA scraper output every night;
// changes land in the admin review queue, nothing is auto-published.
Schedule::command('rera:refresh')->dailyAt('02:30')->withoutOverlapping()->onOneServer();

// Keep public track records in step with what reviewers published during the day.
Schedule::command('developers:refresh-stats')->dailyAt('03:30')->withoutOverlapping()->onOneServer();

// Recompute the PUNJIRAM Score once the day's track records are in (SCORE.md §8).
Schedule::command('score:compute')->dailyAt('04:00')->withoutOverlapping()->onOneServer();
