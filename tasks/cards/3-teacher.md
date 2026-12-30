# Teacher
The panel for teachers and the owner. Prototype: https://claude.ai/artifact/6qkoarARPwVqWWkzHT6c9V

## T-01 · Login and menu
status: todo
needs: F-04, F-09
size: S

- [ ] Staff-only login, and "Sair"
- [ ] Menu: Alunos, Modelos de treino
- [ ] Teacher's name at the top

## T-02 · Student list
status: todo
needs: T-01, F-07
size: M

- [ ] Search that ignores accents
- [ ] Filters with counts: Todos, Sem ficha, Ficha antiga
- [ ] Tags: Em dia, Sem ficha, "Ficha de 4 meses", "Falta enviar"
- [ ] Decide after how many months a plan is old

## T-03 · Add a student
status: todo
needs: T-02, F-08, F-16
size: M

Designed: "Novo aluno" and "Aluno cadastrado".

- [x] Designed
- [ ] Form: name, sex (required), birth date, goal, health note, WhatsApp
- [ ] Suggests a username and creates a first password
- [ ] The password shows once, with buttons to send by WhatsApp and to copy
- [ ] The health note is saved only if the student authorised it
- [ ] Leaving halfway keeps what was typed

## T-04 · Edit a student
status: todo
needs: T-03
size: M

- [x] Designed, as the "Dados" part of the student
- [ ] Change sex, goal, health note and other details
- [ ] Reset the password
- [ ] Deactivate and reactivate, keeping the history; "Desativados" filter in the list

## T-05 · Open a student's plan
status: todo
needs: T-02
size: M

- [ ] Name, age and goal, with the health note as "Atenção"
- [ ] Tabs per workout, and one line per exercise with recipe and total
- [ ] Title and save button stay in view while scrolling

## T-06 · Workout days
status: todo
needs: T-05
size: S

- [ ] Add a workout, up to 5
- [ ] Name it
- [ ] Delete it, with the letters adjusted

## T-07 · Adjust an exercise
status: todo
needs: T-05
size: M

- [ ] Tap the line to open it, one at a time
- [ ] Sets, reps range, until failure or time
- [ ] Rest and technique

## T-08 · Organise exercises
status: todo
needs: T-07
size: S

- [ ] Move up and down, with the cards sliding
- [ ] Move to another workout
- [ ] Repeat and remove

## T-09 · Tips for the student
status: todo
needs: T-07
size: S

- [ ] "Confirmar dica" or Enter turns it into a yellow strip
- [ ] Edit, cancel and remove
- [ ] A tip typed but not confirmed is never lost

## T-10 · Add exercises from the catalog
status: todo
needs: T-05, F-10, F-12
size: L

- [ ] Search that ignores accents, and muscle group filters
- [ ] Tap adds with 3 × 10 a 12 and 1 min; tap again removes
- [ ] Stays fast with all 803 exercises, using still pictures

## T-11 · Total reps per muscle group
status: todo
needs: T-05, F-18
size: M

The owner's key figure.

- [ ] Whole plan on top, and one line per group with bar and sets
- [ ] Split per workout when a group appears in more than one
- [ ] Updates at once, and the changed group flashes
- [ ] "Fora da conta" with the reason, and "Sem exercícios"

## T-12 · Undo and drafts
status: todo
needs: T-07
size: M

- [ ] Undo any change, from the top or from the message
- [ ] Leaving without sending keeps the draft
- [ ] Draft saved to the account, so it opens on another computer

## T-13 · Save and send
status: todo
needs: T-12
size: M

- [ ] One button: "Salvar e enviar" or "✓ Ficha enviada"
- [ ] Sent all at once: the student never sees half a plan
- [ ] The old plan is kept as history
- [ ] Warns if another teacher changed the same plan meanwhile

## T-14 · Plan goal
status: todo
needs: T-05, F-16
size: S

Students see "18 de 60 treinos", so the teacher sets the 60 in the plan. Starts at 60.

- [x] Designed, as "Meta da ficha"
- [ ] Changes in steps of 5, with undo
- [ ] Confirm with the owner that the teacher sets it (F-16)

## T-15 · Start an empty plan
status: todo
needs: T-13, T-16
size: M

- [ ] "Usar o Treino Básico" as the first button
- [ ] "Copiar outro treino": templates and other students' plans
- [ ] Copying a student leaves out their tips
- [ ] Offered only when the whole plan is empty

## T-16 · Workout templates
status: todo
needs: T-07, T-11
size: M

- [ ] List with who it is for, number of workouts and exercises
- [ ] Create and edit, with the same editor as a plan
- [ ] Name required and unique; "Para quem é" optional
- [ ] Shared by all teachers; changes don't affect students' plans

## T-17 · Manage templates
status: todo
needs: T-16
size: S

- [ ] Duplicate, and delete with undo
- [ ] "Salvar esta ficha como modelo", without the student's name and tips
- [ ] Treino Básico stays first and can't be renamed or deleted

## T-18 · Put the real templates in
status: todo
labels: owner
needs: T-16
size: S

All templates in the prototype are made up.

- [ ] Owner sends the real Treino Básico
- [ ] Owner sends or approves the others

## T-19 · Follow a student's progress
status: todo
needs: T-05, S-17
size: L

The student app tells students "Seu professor vai ver isso". Designed: "Progresso".

- [x] Designed
- [ ] Last workout, this month, plan goal and workouts per week
- [ ] Weight per exercise, with the change and a simple line chart
- [ ] "Como foi o treino?" answers

## T-20 · Manage the exercise catalog
status: todo
needs: T-10
size: M

- [x] Designed
- [ ] Add and rename an exercise, with muscle group and picture
- [ ] Mark whether it uses weight
- [ ] Hide one from the catalog without breaking plans that use it
- [ ] Filter for exercises without an animation

## T-21 · Owner manages teachers
status: todo
needs: T-01, F-08
size: M

- [x] Designed, in "Academia"
- [ ] Add, deactivate and reset the password of a teacher
- [ ] Only the owner sees this

## T-22 · Gym settings and my account
status: todo
needs: T-21
size: S

- [x] Designed: "Academia" and "Minha conta"
- [ ] Owner changes the WhatsApp numbers the student app uses
- [ ] Teachers change their own password

## T-23 · Phone, tablet and keyboard
status: todo
needs: T-13, T-16
size: S

- [ ] Usable on a phone and comfortable on a tablet
- [ ] Everything works by keyboard

## T-24 · Test with a teacher
status: todo
labels: owner
needs: T-15, T-17, T-19
size: M

- [ ] A teacher builds a real plan and a template without help
- [ ] The rep totals match a count done by hand
- [ ] Write down where they got stuck, and add cards
