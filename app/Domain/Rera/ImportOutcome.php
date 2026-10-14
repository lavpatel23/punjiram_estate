<?php

namespace App\Domain\Rera;

enum ImportOutcome: string
{
    case Created = 'created';
    case Changed = 'changed';
    case Unchanged = 'unchanged';
    case Reparsed = 'reparsed'; // same portal content, processed again by a newer parser version
}
