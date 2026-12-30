# Student
The app students use on their phones. Prototype: https://claude.ai/artifact/M8nQzLAyM3RBKMRY4tM34T

## S-01 · Login screen
status: todo
needs: F-04, F-09
size: S

- [ ] Username and password, with "Mostrar" and "Ocultar"
- [ ] The keyboard's "Ir" key logs in
- [ ] "Continuar conectado neste celular"
- [ ] Clear messages for wrong password and no internet
- [ ] Deactivated student: kind "acesso pausado" message with a WhatsApp button, only after the right password
- [ ] Same message for a deactivated student who was still logged in
- [ ] The database also refuses a deactivated student's data, not just the screen

## S-02 · "Esqueci minha senha"
status: todo
needs: S-01, F-16
size: S

- [ ] Opens WhatsApp with the gym's number and a ready message

## S-03 · Change my password
status: todo
needs: S-01
size: S

Students start with a password the gym gave them. Designed: "Primeiro acesso" and "Mudar minha senha".

- [x] Designed
- [ ] The first login offers it, and "Agora não" skips it
- [ ] Yellow banner on Hoje, with "Criar minha senha", until the gym's password is changed
- [ ] The banner comes back when a teacher creates a new password
- [ ] The server allows a new password without the current one only while the gym's password is in use
- [ ] In Ajustes, asks for the current password, checked by the server
- [ ] New password in one visible field, at least 6 letters or numbers
- [ ] Change password and stay logged in

## S-04 · Menu and moving between screens
status: todo
needs: S-01
size: M

- [ ] Three tabs: Hoje, Meus treinos, Frequência
- [ ] Forward slides one way, back slides the other
- [ ] The phone's back button works, and never loses a workout

## S-05 · Hoje
status: todo
needs: S-04, S-06
size: M

- [ ] Greeting by time of day, with the student's name and the date
- [ ] Today's workout: name, muscles, minutes, pictures
- [ ] "Começar treino", or "Continuar treino" with "3 de 6 exercícios feitos"
- [ ] "Fazer outro treino" opens Meus treinos
- [ ] "8 treinos em dezembro" opens Frequência

## S-06 · Load the student's plan
status: todo
needs: F-07, F-18
size: M

- [ ] Current plan with days, exercises, tips and last weights
- [ ] Next workout chosen automatically
- [ ] Workout time estimated from sets and rest

## S-07 · Student without a plan
status: todo
needs: S-05
size: S

- [x] Designed
- [ ] Friendly message with a button to talk to the teacher, on Hoje and Meus treinos

## S-08 · Meus treinos
status: todo
needs: S-04, S-06
size: M

- [ ] One tab per workout, with a "É o seu próximo treino" mark
- [ ] Exercise list with picture and "3 × 10 a 12"
- [ ] Start button always in view; says "Continuar" if half done
- [ ] Works with day names that aren't letters

## S-09 · Exercise details
status: todo
needs: S-08
size: S

- [ ] Animation, sets, reps or time, rest, technique and tip
- [ ] "Seus pesos": simple line chart of the last 6 weights, and "Você subiu 5 kg desde 01/12"
- [ ] Hidden for exercises without weight

## S-10 · Exercise screen
status: todo
needs: S-06, F-12
size: L

The main screen: one exercise at a time.

- [ ] Animation, name, reps or time, rest, technique and the teacher's tip
- [ ] Sets shown as dots; progress bar with "3 de 6"
- [ ] Between exercises only the content moves, starting from the top
- [ ] The next animation is loaded in advance
- [ ] Fits on a small phone with large text

## S-11 · Mark sets
status: todo
needs: S-10
size: M

- [ ] "Terminei a 2ª série" as the main button
- [ ] "Terminei todas as séries", hidden on the last set
- [ ] An accidental double tap marks only one set
- [ ] Each set is saved at once, so closing the app loses nothing

## S-12 · Weight
status: todo
needs: S-10
size: M

- [ ] − and + change 1 kg; holding changes it fast
- [ ] Starts from the last weight used and shows "antes 30 kg"
- [ ] Saved automatically to the student's account
- [ ] Hidden for exercises without weight

## S-13 · Rest timer
status: todo
needs: S-11
size: M

- [ ] Ring and countdown, right even after the phone locks
- [ ] Vibrates at the end; iPhones don't vibrate from a web page, so test a sound there
- [ ] "+15 segundos", "Já descansei" and what comes next, with picture
- [ ] No rest screen when the plan has no rest
- [ ] Main button in the same place as on the exercise screen
- [ ] Screen stays on during the workout, if the phone allows it

## S-14 · Swap the exercise order
status: todo
needs: S-10
size: S

- [ ] "Trocar" lists what is left; no reason asked
- [ ] The swapped exercise keeps its sets and comes back later
- [ ] Hidden when only one exercise is left

## S-15 · Pause and continue
status: todo
needs: S-11
size: M

- [ ] "Pausar" goes to Hoje and keeps everything
- [ ] Starting another workout keeps the first one saved
- [ ] Continues on another phone with the same login

## S-16 · Close half-done workouts at the end of the day
status: todo
needs: S-15
size: M

- [ ] With at least one set done, it is saved and counts in the month
- [ ] With none, it is discarded
- [ ] Works even if the student never opens the app again
- [ ] Next time starts fresh

## S-17 · Finish at any time
status: todo
needs: S-11
size: M

- [ ] "Terminar treino" on the exercise and rest screens
- [ ] Confirmation with the waving figure and one dot per exercise
- [ ] With zero sets, explains kindly that it won't count
- [ ] Finishing advances to the next workout

## S-18 · Finish screen
status: todo
needs: S-17, F-18
size: L

- [ ] Front and back figure coloured by sets: 1–2, 3–4, 5–6, 7+
- [ ] The figure is a man or a woman: the sex the teacher registered, unless the student changed it in Ajustes (S-21)
- [ ] The small waving figure matches
- [ ] Calm or sweaty face, the day's highlight, and sets per muscle
- [ ] Muscles light up in order; confetti plays once, smaller if partial
- [ ] "Voltar ao início" always in view

## S-19 · "Como foi o treino?"
status: todo
needs: S-18
size: S

- [ ] Leve, Bom or Pesado, saved with the workout
- [ ] Optional; the teacher sees it in T-19

## S-20 · Frequência
status: todo
needs: S-17, F-16
size: M

- [ ] Calendar with trained days and today marked
- [ ] Month arrows, with the number of workouts per month

## S-21 · Ajustes: letter size, colours, figure, password
status: todo
needs: F-04
size: S

Opened by the "Ajustes" button at the top of Hoje.

- [x] Designed
- [ ] Letter size: Normal, Grande
- [ ] Colours: Claro, Escuro, Igual ao celular
- [ ] "Corpo do desenho": Homem or Mulher, starting from the registered sex and saved to the account
- [ ] Changes show at once on the same screen
- [ ] Letter size and colours remembered on the phone

## S-22 · Talk to the teacher
status: todo
needs: S-05, F-16
size: S

- [ ] "Dúvida? Fale com o professor" opens WhatsApp with the gym's number

## S-23 · Log out
status: todo
needs: S-21
size: S

- [ ] "Sair da conta" is in Ajustes and needs a second tap
- [ ] Clears the student's data from the phone; warns if something wasn't sent yet

## S-24 · Works without internet
status: todo
needs: S-15
size: L

Gym signal can be bad. A workout must never stop because of it.

- [ ] App opens and today's workout runs offline
- [ ] Sets, weights and finished workouts are sent when the signal returns, never twice
- [ ] Today's animations are saved on the phone

## S-25 · When the teacher sends a new plan
status: todo
needs: S-15, T-13
size: M

- [ ] New plan appears the next time the app opens
- [ ] A workout in progress finishes with the old plan
- [ ] Past workouts and weights stay

## S-26 · Install on the home screen
status: todo
needs: S-04
size: S

- [ ] Icon, name and full screen on Android and iPhone
- [ ] Simple instructions with pictures, for each one

## S-27 · Test with older students
status: todo
labels: owner
needs: S-18, S-20, S-24
size: M

- [ ] Two or three students do a real workout without help
- [ ] Screen reader and very large text checked
- [ ] An old, cheap phone still feels fluid
- [ ] Write down where they got stuck, and add cards
