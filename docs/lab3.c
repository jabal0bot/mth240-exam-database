#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int rank, suit;
    srand(time(NULL));

    rank = rand() % 13 + 1;
    suit = rand() % 4 + 1;

    if (rank == 1) printf("A");
    else if (rank == 11) printf("J");
    else if (rank == 12) printf("Q");
    else if (rank == 13) printf("K");
    else printf("%d", rank);

    switch (suit) {
        case 1: printf("\u2663\n"); break; // Clubs
        case 2: printf("\u2666\n"); break; // Diamonds
        case 3: printf("\u2665\n"); break; // Hearts
        case 4: printf("\u2660\n"); break; // Spades
    }

    return 0;
}
