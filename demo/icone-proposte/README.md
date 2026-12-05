# Icone dell'app: le proposte

Le prove per l'icona di Orbita sulla schermata Home (dicembre 2026). È stata scelta la **E**: la O di Orbita come pianeta, con l'anello e la luna dell'orbita ReThink, bianco su nero. La genera `demo/icone.py`. Le altre restano qui per ripensarci.

| Lettere | Idea | Script |
|---|---|---|
| A B C D | logo ReThink intero; orbita su bianco; R nell'orbita su nero; orbita sul viola | `prop.py` |
| E F G H | la O come pianeta con l'anello: nero, bianco, viola, pianeta pieno | `planet.py` |
| I J K L | eclissi totale: con anello (nero, viola), senza anello (nero, viola) | `eclipse.py` |
| M N P Q | eclissi parziale, falce sottile e larga: nero con anello, viola senza | `partial.py` |

`home.png`, `home2.png`, `home3.png`, `home4.png` le mostrano come sulla Home dell'iPhone.
Per rigenerarle: `python3 demo/icone-proposte/planet.py` (e così gli altri). `eclipse.py` va lanciato dopo `planet.py`, `partial.py` dopo `eclipse.py`: ognuno mette accanto le scelte del giro prima.
