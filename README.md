# Klag bedre

En fri vejledning til AI-assistenter, der hjælper borgere med at skrive til danske myndigheder: aktindsigt, klager, ansøgninger og svar på breve.

Vejledningen er skrevet til botten, ikke til borgeren. Du sætter den ind i ChatGPT, Claude, Copilot eller en anden assistent, før du beder om hjælp. På [klagbedre.dk](https://klagbedre.dk/) vælger du, hvad du skal skrive, og kopierer vejledningen med én knap.

Bruger du en assistent, der kan installere skills, ligger vejledningen også som skill i [skills/klag-bedre](skills/klag-bedre/).

## Hvorfor

Myndighederne får flere og længere henvendelser skrevet med AI. Borgerrådgivere fortæller om [klager på op til 100 sider](https://www.tv2ostjylland.dk/odder/flere-borgere-bruger-ai-til-at-klage-til-kommunen-d7071), hvor de før var en halv til en hel side. En lang klage tager længere tid at behandle, og det vigtige drukner. Folketingets Ombudsmand peger i Overblik #27 på, at myndigheder kan vejlede borgere om at bruge AI til en henvendelse. Klag bedre er skrevet til den AI, borgeren allerede bruger.

## Sådan bruger du den

1. Åbn [VEJLEDNING.md](VEJLEDNING.md) og kopiér hele teksten.
2. Sæt den ind i din AI-assistent som det første i en ny samtale. Vælg gerne den stærkeste model, du har adgang til.
3. Fortæl, hvad du skal skrive, og svar på assistentens spørgsmål. Den begynder med fristen og et kort reality check: kan en klage eller en anmodning give dig det, du vil opnå, og er der en hurtigere vej?
4. Læs udkastet, ret det, og send det selv.

## Hvad den ikke er

Vejledningen er ikke juridisk rådgivning. Følg klagevejledningen i myndighedens egen afgørelse. Ved store eller komplicerede sager kan kommunens borgerrådgiver, retshjælp eller en interesseorganisation hjælpe.

## Kilder

- [Folketingets Ombudsmand: Overblik #27](https://www.ombudsmanden.dk/find-viden/myndighedsguiden/specifikke-sagsomraader/27-behandling-af-omfattende-eller-uklare-henvendelser-udarbejdet-ved-brug-af-ai), behandling af omfattende eller uklare henvendelser udarbejdet ved brug af AI
- [Justitsministeriet: notat af 26. november 2026](https://www.danva.dk/media/12270/justitsministeriets-notat-om-behandling-af-ai-genererede-aktindsigtsanmodninger.pdf) om behandling af AI-genererede aktindsigtsanmodninger
- [Offentlighedsloven](https://www.retsinformation.dk/eli/lta/2020/145) (§§ 7, 9, 11, 14 og 36), [forvaltningsloven](https://www.retsinformation.dk/eli/lta/2014/433) (§§ 7, 9 og 25) og [retssikkerhedsloven](https://www.retsinformation.dk/eli/lta/2026/680) (§§ 5 og 67), [miljøoplysningsloven](https://www.retsinformation.dk/eli/lta/2017/980) og [databeskyttelsesforordningen](https://eur-lex.europa.eu/legal-content/DA/TXT/?uri=CELEX:32016R0679) (artikel 9, 15, 16 og 22)
- Ankestyrelsen: [principmeddelelse 38-23](https://www.ast.dk/for-myndigheder/principmeddelelser/2023/014d4f6c-3732-4a47-9851-4d32db9365ab) om klagefrist og digitale klager, [bekendtgørelse nr. 1032 af 20. november 2026](https://www.retsinformation.dk/eli/accn/B20260103205) (§ 13) og [At skrive en afgørelse](https://ast.dk/publikationer/at-skrive-en-afgorelse/@@download/publication) (afsnit 2.6.3 om mundtlige klager)
- Forbrugerrådet Tænk: ["Sådan bruger du AI til at skrive en klage"](https://taenk.dk/raadgivning/rettigheder/saadan-bruger-du-ai-til-skrive-en-klage) (2. september 2026)

## Sådan er repoet bygget

Siden på klagbedre.dk ligger i [site/](site/) som ren HTML uden byggetrin. VEJLEDNING.md er originalen. Ret kun den, og kør `python3 scripts/sync-guide.py`, så bliver kopierne i siden, i site/vejledning.txt og .md og i skillen opdateret. Et tjek på GitHub fejler, hvis en kopi afviger.

## Statistik

Siden tæller besøg på serveren, ikke i din browser. [functions/_middleware.js](functions/_middleware.js) gemmer kun samlede tal pr. dag: hvilken side, hvilket land, hvilken hjemmeside folk kom fra, om det var en browser, en AI eller en robot, og hvilken AI-knap der blev trykket på. Der er ingen cookies og intet script, og IP-adresser bliver ikke gemt.

## Bidrag

Forbedringer er velkomne. Opret et issue eller en pull request, især hvis du arbejder med sagsbehandling, klager eller forvaltningsret og kan se noget, der er forkert eller mangler. Vejledningen skal være kort. Foreslå gerne, hvad vi kan skære væk. Skriv aldrig personoplysninger eller detaljer fra en konkret sag i et issue. Du kan også bruge feedbackformularen på [klagbedre.dk](https://klagbedre.dk/#feedback).

Klag bedre er en beta, skrevet af Henrik Moltke med hjælp fra AI, primært Claude.

## Licens

Teksten er udgivet under [Creative Commons Navngivelse 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.da). Du må bruge, dele og ændre den, også kommercielt, hvis du krediterer.

Lavet af Henrik Moltke, journalist, [moltke.website](https://moltke.website).

## In English

Klag bedre ("Complain better") is an open guide written for AI assistants that help people in Denmark write to public authorities: freedom of information requests, appeals, benefit applications and replies to official letters. Paste it into your assistant before asking for help. It makes the assistant start with the deadline and a short, honest reality check, ask the questions that can change the case before writing, write short, avoid invented legal references, protect personal data and leave the sending to the human. Licensed CC BY 4.0. Contributions welcome.
