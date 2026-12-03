# Verdrinktest

Valt in elk level op veel plekken in het water en kijkt of je na het terugkomen stevig staat en niet meteen weer verdrinkt (5 seconden stilstaan, vijanden gewoon aan).

    node tools/verdrinktest/verdrink.js noord1,oost4      # zonder levels: alle levels met water
    MODUS=loop node tools/verdrinktest/verdrink.js oost3  # eerst op de grond vóór het water lopen

Pas ROOT in serve.js aan als de repo ergens anders staat. Elke regel FOUT met "opnieuw":true = de bug is terug.
