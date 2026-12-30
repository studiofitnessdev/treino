# Teacher
The panel for teachers and the owner. Prototype: https://claude.ai/artifact/6qkoarARPwVqWWkzHT6c9V

## T-01 · Login and menu
status: review
needs: F-04, F-09
size: S

- [x] Staff-only login, and "Sair"
- [x] Menu: Alunos, Modelos de treino
- [x] Teacher's name at the top

## T-02 · Student list
status: review
needs: T-01, F-07
size: M

- [x] Search that ignores accents
- [x] Filters with counts: Todos, Sem ficha, Ficha antiga
- [x] Tags: Em dia, Sem ficha, "Ficha de 4 meses", "Falta enviar"
- [ ] Decide after how many months a plan is old

It is 3 months for now. The gym confirms.

## T-03 · Add a student
status: review
needs: T-02, F-08, F-16
size: M

Designed: "Novo aluno" and "Aluno cadastrado".

- [x] Designed
- [x] Form: name, sex (required), birth date, goal, health note, WhatsApp
- [x] Suggests a username and creates a first password
- [x] The password shows once, with buttons to send by WhatsApp and to copy
- [x] The health note is saved only if the student authorised it
- [x] Leaving halfway keeps what was typed

## T-04 · Edit a student
status: review
needs: T-03
size: M

- [x] Designed, as the "Dados" part of the student
- [x] Change sex, goal, health note and other details
- [x] Reset the password
- [x] Deactivate by hand when the membership ends, and reactivate, keeping the history; "Desativados" filter in the list

## T-05 · Open a student's plan
status: review
needs: T-02
size: M

- [x] Name, age and goal, with the health note as "Atenção"
- [x] Tabs per workout, and one line per exercise with recipe and total
- [x] Title and save button stay in view while scrolling

## T-06 · Workout days
status: review
needs: T-05
size: S

- [x] Add a workout, up to 5
- [x] Name it
- [x] Delete it, with the letters adjusted

## T-07 · Adjust an exercise
status: review
needs: T-05
size: M

- [x] Tap the line to open it, one at a time
- [x] Sets, reps range, until failure or time
- [x] Rest and technique

## T-08 · Organise exercises
status: review
needs: T-07
size: S

- [x] Move up and down, with the cards sliding
- [x] Move to another workout
- [x] Repeat and remove

## T-09 · Tips for the student
status: review
needs: T-07
size: S

- [x] "Confirmar dica" or Enter turns it into a yellow strip
- [ ] Edit, cancel and remove
- [ ] A tip typed but not confirmed is never lost

## T-10 · Add exercises from the catalog
status: review
needs: T-05, F-10, F-12
size: L

- [x] Search that ignores accents, and muscle group filters
- [x] Tap adds with 3 × 10 a 12 and 1 min; tap again removes
- [x] Stays fast with all 803 exercises, using still pictures

## T-11 · Total reps per muscle group
status: review
needs: T-05, F-18
size: M

The owner's key figure.

- [x] Whole plan on top, and one line per group with bar and sets
- [x] Split per workout when a group appears in more than one
- [x] Updates at once, and the changed group flashes
- [x] "Fora da conta" with the reason, and "Sem exercícios"

## T-12 · Undo and drafts
status: review
needs: T-07
size: M

- [x] Undo any change, from the top or from the message
- [x] Leaving without sending keeps the draft
- [x] Draft saved to the account, so it opens on another computer

## T-13 · Save and send
status: review
needs: T-12
size: M

- [x] One button: "Salvar e enviar" or "✓ Ficha enviada"
- [x] Sent all at once: the student never sees half a plan
- [x] The old plan is kept as history
- [x] Warns if another teacher changed the same plan meanwhile

## T-15 · Start an empty plan
status: review
needs: T-13, T-16
size: M

- [x] "Usar o Treino Básico" as the first button
- [x] "Copiar outro treino": templates and other students' plans
- [x] Copying a student leaves out their tips
- [x] Offered only when the whole plan is empty

## T-16 · Workout templates
status: review
needs: T-07, T-11
size: M

- [x] List with who it is for, number of workouts and exercises
- [x] Create and edit, with the same editor as a plan
- [x] Name required and unique; "Para quem é" optional
- [x] Shared by all teachers; changes don't affect students' plans

## T-17 · Manage templates
status: review
needs: T-16
size: S

- [x] Duplicate, and delete with undo
- [x] "Salvar esta ficha como modelo", without the student's name and tips
- [x] Treino Básico stays first and can't be renamed or deleted

## T-18 · Put the real templates in
status: todo
labels: owner
needs: T-16
size: S

All templates in the prototype are made up.

- [ ] Owner sends the real Treino Básico
- [ ] Owner sends or approves the others

## T-19 · Follow a student's progress
status: review
needs: T-05, S-17
size: L

The student app tells students "Seu professor vai ver isso". Designed: "Progresso".

- [x] Designed
- [x] Last workout, this month and workouts per week
- [x] Weight per exercise, with the change and a simple line chart
- [x] "Como foi o treino?" answers

## T-20 · Manage the exercise catalog
status: doing
needs: T-10
size: M

- [x] Designed
- [ ] Add and rename an exercise, with muscle group and picture
- [x] Mark whether it uses weight
- [x] Hide one from the catalog without breaking plans that use it
- [x] Filter for exercises without an animation

Works, except for sending a picture: that is still done in this repo.

## T-21 · Owner manages teachers
status: review
needs: T-01, F-08
size: M

- [x] Designed, in "Academia"
- [x] Add, deactivate and reset the password of a teacher
- [x] Only the owner sees this

## T-22 · Gym settings and my account
status: review
needs: T-21
size: S

- [x] Designed: "Academia" and "Minha conta"
- [x] Owner changes the WhatsApp number the student app uses; accepts landlines and numbers pasted with +55
- [x] Teachers change their own password

## T-23 · Phone, tablet and keyboard
status: doing
needs: T-13, T-16
size: S

- [ ] Usable on a phone and comfortable on a tablet
- [ ] Everything works by keyboard

Fits a phone without scrolling sideways. Keyboard and tablet not checked.

## T-24 · Test with a teacher
status: todo
labels: owner
needs: T-15, T-17, T-19
size: M

- [ ] A teacher builds a real plan and a template without help
- [ ] The rep totals match a count done by hand
- [ ] Write down where they got stuck, and add cards
