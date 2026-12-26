<?php
// Prints a times table.
$n = 7;
foreach (range(1, 10) as $i) {
    echo "$n x $i = " . $n * $i . PHP_EOL;
}
