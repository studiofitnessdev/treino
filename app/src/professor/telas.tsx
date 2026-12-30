// The screens, as approved in the prototype. What they show and do comes from `v` (see professor.tsx).
import { Fragment } from 'preact';
import type { V } from './professor';

export const Topo = ({ v }: { v: V }) => (
  <>
    <header style="background: #161616; color: #FFFFFF; padding: 12px max(24px, 3vw); display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px">
      <div style="display: flex; align-items: baseline; gap: 6px; font-weight: 700; font-size: 20px; letter-spacing: 0.02em">
        STUDIO <span style="color: #FF6E66">FITNESS</span>
      </div>
      <div class="ttl" style="font-size: 16px; color: #D0D0D0">
        Painel do professor
      </div>
      <nav aria-label="Seções" style="display: flex; flex-wrap: wrap; gap: 6px">
        <button
          onClick={v.goAlunos}
          aria-current={v.navA.cur}
          style={`height: 44px; padding: 0 16px; border-radius: 10px; border: none; color: #FFFFFF; font-weight: 700; background: ${v.navA.bg}`}
        >
          Alunos
        </button>
        <button
          onClick={v.goModelos}
          aria-current={v.navM.cur}
          style={`height: 44px; padding: 0 16px; border-radius: 10px; border: none; color: #FFFFFF; font-weight: 700; background: ${v.navM.bg}`}
        >
          Modelos de treino
        </button>
        <button
          onClick={v.goExs}
          aria-current={v.navE.cur}
          style={`height: 44px; padding: 0 16px; border-radius: 10px; border: none; color: #FFFFFF; font-weight: 700; background: ${v.navE.bg}`}
        >
          Exercícios
        </button>
        {v.isOwner && (
          <>
            <button
              onClick={v.goGym}
              aria-current={v.navG.cur}
              style={`height: 44px; padding: 0 16px; border-radius: 10px; border: none; color: #FFFFFF; font-weight: 700; background: ${v.navG.bg}`}
            >
              Academia
            </button>
          </>
        )}
      </nav>
      <div style="flex: 1" />
      <button
        onClick={v.goAcct}
        aria-current={v.navC.cur}
        style={`height: 44px; padding: 0 14px; border-radius: 10px; border: none; background: ${v.navC.bg}; color: #FFFFFF; font-weight: 700; display: flex; align-items: center; gap: 8px`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
        {v.userName}
      </button>
      <button onClick={v.logout} style="height: 44px; padding: 0 16px; border-radius: 10px; border: 2px solid #4D4D4D; background: transparent; color: #FFFFFF; font-weight: 700">
        Sair
      </button>
    </header>
  </>
);

export const Alunos = ({ v }: { v: V }) => (
  <>
    {v.isAlunos && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 24px">
            <div style="flex: 1 1 320px">
              <h1 style="margin: 0; font-size: 36px; line-height: 1.1">Alunos</h1>
              <p style="margin: 6px 0 0; color: var(--muted); font-size: 17px">Escolha um aluno para montar ou ajustar a ficha.</p>
            </div>
            <button
              onClick={v.goNew}
              style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap"
            >
              {v.newStuLabel}
            </button>
            <div style="flex: 1 1 100%; display: flex; flex-direction: column; gap: 6px">
              <label for="pf-q" style="font-weight: 700">
                Procurar aluno
              </label>
              <input
                id="pf-q"
                value={v.q}
                onInput={v.setQ}
                placeholder="Digite o nome"
                style="height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
              />
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px">
            {v.filters.map((f, fI) => (
              <Fragment key={fI}>
                <button
                  onClick={f.pick}
                  aria-pressed={f.on}
                  style={`height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid ${f.border}; background: ${f.bg}; color: ${f.color}; font-weight: 700`}
                >
                  {f.label} · {f.count}
                </button>
              </Fragment>
            ))}
          </div>
          <div style="background: var(--card); border-radius: 16px; border: 1px solid var(--line); overflow: hidden">
            {v.students.map((s, sI) => (
              <Fragment key={sI}>
                <button
                  class="hov stu"
                  onClick={s.open}
                  style="width: 100%; display: flex; align-items: center; gap: 16px; padding: 16px 20px; border: none; border-bottom: 1px solid var(--line); background: var(--card); text-align: left; min-height: 76px"
                >
                  <span style="width: 48px; height: 48px; flex: none; border-radius: 24px; background: #EDEAE5; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 18px">
                    {s.ini}
                  </span>
                  <span style="flex: 1; display: flex; flex-direction: column">
                    <span style="font-size: 19px; font-weight: 700">{s.name}</span>
                    <span style="color: var(--muted)">
                      {s.age} anos · {s.info}
                    </span>
                  </span>
                  <span style={`flex: none; padding: 6px 12px; border-radius: 16px; background: ${s.tagBg}; color: ${s.tagColor}; font-weight: 700; font-size: 15px`}>
                    {s.tag}
                  </span>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4D4D4D" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </Fragment>
            ))}
            {v.noStudents && (
              <>
                <p style="margin: 0; padding: 24px 20px; color: var(--muted)">Nenhum aluno com esse nome.</p>
              </>
            )}
          </div>
          {v.warn && <p role="alert" style="margin: 0; color: var(--redtext); font-weight: 700">{v.warn}</p>}
        </main>
      </>
    )}
  </>
);

export const Modelos = ({ v }: { v: V }) => (
  <>
    {v.isModelos && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 24px">
            <div style="flex: 1 1 400px">
              <h1 style="margin: 0; font-size: 36px; line-height: 1.1">Modelos de treino</h1>
              <p style="margin: 6px 0 0; color: var(--muted); font-size: 17px; max-width: 620px">
                Treinos prontos para começar a ficha de um aluno. Todos os professores usam os mesmos modelos.
              </p>
            </div>
            <button
              onClick={v.newModel}
              style="height: 56px; padding: 0 24px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap"
            >
              {v.newLabel}
            </button>
          </div>
          <div style="background: var(--card); border-radius: 16px; border: 1px solid var(--line); overflow: hidden">
            {v.modelCards.map((m, mI) => (
              <Fragment key={mI}>
                <button
                  class="hov"
                  onClick={m.edit}
                  style="width: 100%; display: flex; align-items: center; gap: 16px; padding: 16px 20px; border: none; border-bottom: 1px solid var(--line); background: var(--card); text-align: left; min-height: 84px"
                >
                  <span style="flex: 1; display: flex; flex-direction: column; gap: 2px">
                    <span style="font-size: 19px; font-weight: 700; overflow-wrap: anywhere">{m.name}</span>
                    <span style="color: var(--muted)">{m.sub}</span>
                    <span style="color: var(--muted); font-size: 15px">{m.dayNames}</span>
                  </span>
                  {m.tag && (
                    <>
                      <span style="flex: none; padding: 6px 12px; border-radius: 16px; background: #FFF1CC; color: #3F3200; font-weight: 700; font-size: 15px">
                        {m.tag}
                      </span>
                    </>
                  )}
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#4D4D4D"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    aria-hidden="true"
                    style="flex: none"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </Fragment>
            ))}
          </div>
          <p style="margin: 0; color: var(--muted); font-size: 15px">Mudar ou apagar um modelo não altera as fichas dos alunos.</p>
          {v.deletedText && (
            <>
              <div
                class="toast"
                role="status"
                style="position: sticky; bottom: 16px; z-index: 5; display: flex; align-items: center; gap: 16px; padding: 12px 16px; border-radius: 12px; background: #161616; color: #FFFFFF"
              >
                <span style="flex: 1">{v.deletedText}</span>
                <button
                  onClick={v.undoDelete}
                  style="height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid #FFFFFF; background: transparent; color: #FFFFFF; font-weight: 700"
                >
                  Desfazer
                </button>
              </div>
            </>
          )}
        </main>
      </>
    )}
  </>
);

export const Ficha = ({ v }: { v: V }) => (
  <>
    {v.isFicha && (
      <>
        <main class={v.enter} style="max-width: 1320px; margin: 0 auto; padding: 20px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 18px">
          <div
            ref={v.topRef}
            class="acts"
            style="background: var(--bg); padding: 12px 0; margin: -12px 0; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px"
          >
            <button
              onClick={v.goBack}
              style="height: 44px; padding: 0 14px 0 8px; border-radius: 10px; border: none; background: transparent; font-weight: 700; display: flex; align-items: center; gap: 4px; color: var(--muted)"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              {v.head.back}{' '}
            </button>
            <div style="flex: 1 1 280px">
              <h1 style="margin: 0; font-size: 32px; line-height: 1.1">{v.head.title}</h1>
              <p style="margin: 4px 0 0; color: var(--muted)">{v.head.sub}</p>
            </div>
            <button
              onClick={v.undo}
              disabled={v.cantUndo}
              style={`height: 48px; padding: 0 16px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; opacity: ${v.undoOpacity}; display: flex; align-items: center; gap: 8px`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M9 14L4 9l5-5" />
                <path d="M4 9h10a6 6 0 010 12h-3" />
              </svg>
              Desfazer{' '}
            </button>
            <button
              onClick={v.save}
              disabled={v.saveOff}
              style={`height: 52px; min-width: 190px; padding: 0 22px; border-radius: 12px; border: none; background: ${v.saveBg}; color: ${v.saveFg}; font-weight: 700; font-size: 18px; white-space: nowrap`}
            >
              {v.saveLabel}
            </button>
          </div>
          {v.isStu && (
            <>
              <nav aria-label="Partes do aluno" style="display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 2px solid var(--line)">
                {v.subs.map((b, bI) => (
                  <Fragment key={bI}>
                    <button
                      onClick={b.go}
                      aria-current={b.cur}
                      style={`height: 48px; padding: 0 18px; border: none; border-bottom: 4px solid ${b.line}; margin-bottom: -2px; background: transparent; color: ${b.color}; font-weight: 700; font-size: 18px`}
                    >
                      {b.label}
                    </button>
                  </Fragment>
                ))}
              </nav>
            </>
          )}
          {v.noteText && (
            <>
              <div style="padding: 12px 16px; border-radius: 12px; background: #FFF1CC; color: #3F3200">
                <b>Atenção:</b> {v.noteText}
              </div>
            </>
          )}
          {v.canName && (
            <>
              <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 16px 20px; display: flex; flex-wrap: wrap; gap: 14px 20px">
                <div style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 6px">
                  <label for="pf-mn" style="font-weight: 700">
                    Nome do modelo
                  </label>
                  <input
                    id="pf-mn"
                    maxlength={40}
                    value={v.mname}
                    onInput={v.setMname}
                    placeholder="ex.: Pernas para iniciantes"
                    style={`height: 52px; border-radius: 12px; border: 2px solid ${v.nameBorder}; background: var(--card); padding: 0 16px; font-size: 18px; font-weight: 700`}
                  />
                  {v.nameErr && (
                    <>
                      <span role="alert" style="color: var(--redtext); font-weight: 700">
                        {v.nameErr}
                      </span>
                    </>
                  )}
                </div>
                <div style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 6px">
                  <label for="pf-md" style="font-weight: 700">
                    Para quem é (opcional)
                  </label>
                  <input
                    id="pf-md"
                    maxlength={60}
                    value={v.mdesc}
                    onInput={v.setMdesc}
                    placeholder="ex.: Alunos que treinam 2 vezes por semana"
                    style="height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                  />
                </div>
              </div>
            </>
          )}
          <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
            <section style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
              <div role="tablist" style="display: flex; flex-wrap: wrap; gap: 8px">
                {v.tabs.map((t, tI) => (
                  <Fragment key={tI}>
                    <button
                      role="tab"
                      aria-selected={t.on}
                      onClick={t.pick}
                      style={`min-height: 56px; padding: 6px 18px; border-radius: 12px; border: 2px solid ${t.border}; background: ${t.bg}; color: ${t.color}; text-align: left; display: flex; flex-direction: column; justify-content: center`}
                    >
                      <span style="font-weight: 700; font-size: 18px">Treino {t.L}</span>
                      <span style="font-size: 14px; opacity: 0.85">{t.count}</span>
                    </button>
                  </Fragment>
                ))}
                {v.canAddDay && (
                  <>
                    <button
                      onClick={v.addDay}
                      style="min-height: 56px; padding: 0 18px; border-radius: 12px; border: 2px dashed #A8A39B; background: transparent; font-weight: 700; color: var(--muted)"
                    >
                      + Novo treino
                    </button>
                  </>
                )}
              </div>
              {v.picking && (
                <>
                  <div
                    class="e-fwd"
                    style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px"
                  >
                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
                      <h2 style="margin: 0; font-size: 24px; flex: 1 1 260px">Toque para colocar no Treino {v.cur.L}</h2>
                      <button
                        onClick={v.closePick}
                        style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: #161616; color: #FFFFFF; font-weight: 700; font-size: 17px"
                      >
                        {v.doneLabel}
                      </button>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px">
                      <label for="pf-pq" style="font-weight: 700">
                        Procurar exercício
                      </label>
                      <input
                        ref={v.searchRef}
                        id="pf-pq"
                        value={v.pq}
                        onInput={v.setPq}
                        placeholder="ex.: supino, rosca, leg press"
                        style="height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                      />
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 8px">
                      {v.groupChips.map((g, gI) => (
                        <Fragment key={gI}>
                          <button
                            onClick={g.pick}
                            aria-pressed={g.on}
                            style={`height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700`}
                          >
                            {g.label}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px">
                      {v.pickList.map((p, pI) => (
                        <Fragment key={pI}>
                          <button
                            class="hov"
                            onClick={p.add}
                            aria-pressed={p.on}
                            aria-label={p.aria}
                            style={`min-height: 76px; padding: 8px 12px 8px 8px; border-radius: 14px; border: 2px solid ${p.border}; background: var(--card); display: flex; align-items: center; gap: 12px; text-align: left`}
                          >
                            <span style="width: 56px; height: 56px; flex: none; border-radius: 10px; background: #FFFFFF; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; overflow: hidden">
                              {p.img && (
                                <>
                                  <img src={p.img} onError={v.imgFail} loading="lazy" decoding="async" alt="" style="width: 100%; height: 100%; object-fit: contain" />
                                </>
                              )}
                              {p.noImg && (
                                <>
                                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#777777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                                    <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                                  </svg>
                                </>
                              )}
                            </span>
                            <span style="flex: 1; display: flex; flex-direction: column">
                              <span style="font-weight: 700; line-height: 1.25">{p.n}</span>
                              <span style={`font-size: 14px; color: ${p.subColor}; font-weight: ${p.subWeight}`}>{p.sub}</span>
                            </span>
                            <span
                              aria-hidden="true"
                              style={`width: 36px; height: 36px; flex: none; border-radius: 18px; background: ${p.plusBg}; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700`}
                            >
                              {p.mark}
                            </span>
                          </button>
                        </Fragment>
                      ))}
                    </div>
                    {v.noPick && (
                      <>
                        <p style="margin: 0; padding: 12px 0">Nenhum exercício encontrado.</p>
                      </>
                    )}
                    <p style="margin: 0; color: var(--muted); font-size: 15px">{v.pickMore}</p>
                  </div>
                </>
              )}
              {v.notPicking && (
                <>
                  <div class={v.dayEnter} style="display: flex; flex-direction: column; gap: 12px">
                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
                      <label for="pf-dn" style="font-weight: 700">
                        Nome do Treino {v.cur.L}
                      </label>
                      <input
                        id="pf-dn"
                        value={v.cur.name}
                        onInput={v.setDayName}
                        placeholder="ex.: Pernas"
                        style="flex: 1 1 200px; height: 48px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); padding: 0 14px; font-size: 18px; font-weight: 700"
                      />
                      {v.canRemoveDay && (
                        <>
                          <button
                            onClick={v.removeDay}
                            style="height: 48px; padding: 0 14px; border-radius: 10px; border: none; background: transparent; color: var(--redtext); font-weight: 700"
                          >
                            Apagar este treino
                          </button>
                        </>
                      )}
                    </div>
                    {v.dayEmpty && (
                      <>
                        <div style="background: var(--card); border: 2px dashed #A8A39B; border-radius: 16px; padding: 32px 24px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center">
                          <div style="font-size: 22px; font-weight: 700">O Treino {v.cur.L} ainda está vazio</div>
                          <div style="color: var(--muted)">{v.emptyText}</div>
                          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px">
                            {v.canUseBasico && (
                              <>
                                <button
                                  onClick={v.useBasico}
                                  style="height: 56px; padding: 0 24px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px"
                                >
                                  Usar o Treino Básico
                                </button>
                              </>
                            )}
                            {v.canStart && (
                              <>
                                <button
                                  onClick={v.toggleCopy}
                                  aria-expanded={v.copyOpen}
                                  style="height: 56px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; font-size: 18px"
                                >
                                  Copiar outro treino
                                </button>
                              </>
                            )}
                            <button
                              onClick={v.openPick}
                              style="height: 56px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; font-size: 18px"
                            >
                              + Adicionar exercício
                            </button>
                          </div>
                          {v.copyOpen && (
                            <>
                              <div class="exp" style="width: 100%; max-width: 620px; display: flex; flex-direction: column; gap: 18px; text-align: left">
                                {v.sources.map((g, gI) => (
                                  <Fragment key={gI}>
                                    <div style="display: flex; flex-direction: column; gap: 8px">
                                      <b>{g.title}</b>
                                      {g.items.map((c, cI) => (
                                        <Fragment key={cI}>
                                          <button
                                            class="hov"
                                            onClick={c.use}
                                            style="min-height: 56px; padding: 8px 16px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 2px 12px; text-align: left"
                                          >
                                            <span style="font-weight: 700">{c.name}</span>
                                            <span style="color: var(--muted)">{c.sub}</span>
                                          </button>
                                        </Fragment>
                                      ))}
                                    </div>
                                  </Fragment>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </>
                    )}
                    <div data-list="1" style="display: flex; flex-direction: column; gap: 10px">
                      {v.rows.map((r, rI) => (
                        <Fragment key={rI}>
                          <article data-uid={r.uid} class={r.cls} style={`background: var(--card); border: ${r.border}; border-radius: 16px; overflow: hidden`}>
                            <button
                              class="hov exr"
                              onClick={r.toggle}
                              aria-expanded={r.open}
                              style="width: 100%; min-height: 84px; padding: 10px 16px; border: none; background: var(--card); display: flex; align-items: center; gap: 14px; text-align: left"
                            >
                              <span class="num" style="width: 22px; flex: none; font-weight: 700; font-size: 18px; color: var(--muted); text-align: center">
                                {r.num}
                              </span>
                              <span style="width: 60px; height: 60px; flex: none; border-radius: 10px; background: #FFFFFF; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; overflow: hidden">
                                {r.img && (
                                  <>
                                    <img src={r.img} onError={v.imgFail} loading="lazy" decoding="async" alt="" style="width: 100%; height: 100%; object-fit: contain" />
                                  </>
                                )}
                                {r.noImg && (
                                  <>
                                    <svg
                                      width="26"
                                      height="26"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="#777777"
                                      stroke-width="2"
                                      stroke-linecap="round"
                                      aria-hidden="true"
                                    >
                                      <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                                    </svg>
                                  </>
                                )}
                              </span>
                              <span style="flex: 1; display: flex; flex-direction: column; gap: 2px">
                                <span style="font-size: 19px; font-weight: 700; line-height: 1.2">{r.n}</span>
                                <span style="font-size: 17px">{r.recipe}</span>
                              </span>
                              <span style="flex: none; text-align: right; display: flex; flex-direction: column">
                                <span style={`font-size: 18px; font-weight: 700; color: ${r.sumColor}`}>{r.sum}</span>
                                <span class="grp" style="font-size: 14px; color: var(--muted)">
                                  {r.gl}
                                </span>
                              </span>
                              <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#4D4D4D"
                                stroke-width="2.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true"
                                style={`flex: none; transition: transform .2s ease; transform: ${r.chev}`}
                              >
                                <path d="M6 9l6 6 6-6" />
                              </svg>
                            </button>
                            {r.tipShown && (
                              <>
                                <div
                                  class={r.tipCls}
                                  style="margin: 0 16px 14px; padding: 6px 6px 6px 14px; border-radius: 12px; background: #FFF1CC; color: #3F3200; display: flex; align-items: center; gap: 10px"
                                >
                                  <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2.2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    aria-hidden="true"
                                    style="flex: none"
                                  >
                                    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
                                  </svg>
                                  <span style="flex: 1; overflow-wrap: anywhere">{r.tip}</span>
                                  <button
                                    onClick={r.editTip}
                                    aria-label={`Editar a dica de ${r.n}`}
                                    style="height: 44px; flex: none; padding: 0 12px; border-radius: 10px; border: none; background: transparent; font-weight: 700; text-decoration: underline"
                                  >
                                    Editar dica
                                  </button>
                                </div>
                              </>
                            )}
                            {r.tipEditing && (
                              <>
                                <div
                                  class="exp"
                                  style="margin: 0 16px 14px; padding: 14px; border-radius: 12px; background: #FFF1CC; color: #3F3200; display: flex; flex-direction: column; gap: 8px"
                                >
                                  <label for="pf-tip" style="font-weight: 700">
                                    Dica para o aluno
                                  </label>
                                  <div style="display: flex; flex-wrap: wrap; gap: 8px">
                                    <input
                                      ref={v.tipRef}
                                      id="pf-tip"
                                      maxlength={140}
                                      value={v.tipText}
                                      onInput={v.setTipText}
                                      onKeyDown={v.tipKey}
                                      placeholder="ex.: Banco na posição 3"
                                      style="flex: 1 1 260px; height: 48px; border-radius: 10px; border: 2px solid #8A6D00; background: #FFFFFF; padding: 0 12px; font-size: 17px"
                                    />
                                    <button
                                      onClick={v.confirmTip}
                                      style="height: 48px; padding: 0 18px; border-radius: 10px; border: none; background: var(--ok); color: #FFFFFF; font-weight: 700; display: flex; align-items: center; gap: 8px; white-space: nowrap"
                                    >
                                      <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="3"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        aria-hidden="true"
                                      >
                                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                                      </svg>
                                      {v.tipBtn}
                                    </button>
                                    <button
                                      onClick={v.cancelTip}
                                      style="height: 48px; padding: 0 12px; border-radius: 10px; border: none; background: transparent; font-weight: 700"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              </>
                            )}
                            {r.open && (
                              <>
                                <div class="exp" style="padding: 14px 16px 16px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 16px">
                                  <div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 10px">
                                    {r.steps.map((q, qI) => (
                                      <Fragment key={qI}>
                                        <div style="display: flex; flex-direction: column; gap: 4px">
                                          <span style="font-size: 14px; font-weight: 700; color: var(--muted)">{q.label}</span>
                                          <div style="display: flex; align-items: center; border: 2px solid var(--line); border-radius: 10px; overflow: hidden">
                                            <button
                                              onClick={q.dn}
                                              aria-label={q.dnA}
                                              style="width: 44px; height: 44px; border: none; background: #F4F2EF; font-size: 20px; font-weight: 700"
                                            >
                                              −
                                            </button>
                                            <span aria-live="polite" style="width: 32px; text-align: center; font-weight: 700; font-size: 18px">
                                              {q.val}
                                            </span>
                                            <button
                                              onClick={q.up}
                                              aria-label={q.upA}
                                              style="width: 44px; height: 44px; border: none; background: #F4F2EF; font-size: 20px; font-weight: 700"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>
                                      </Fragment>
                                    ))}
                                    <div style="display: flex; flex-direction: column; gap: 4px">
                                      <label for={`pf-k${r.uid}`} style="font-size: 14px; font-weight: 700; color: var(--muted)">
                                        Cada série
                                      </label>
                                      <select id={`pf-k${r.uid}`} value={r.kind} onChange={r.setKind}>
                                        <option value="reps">Repetições</option>
                                        <option value="falha">Até a falha</option>
                                        <option value="tempo">Tempo</option>
                                      </select>
                                    </div>
                                    <div style="display: flex; flex-direction: column; gap: 4px">
                                      <label for={`pf-r${r.uid}`} style="font-size: 14px; font-weight: 700; color: var(--muted)">
                                        Descanso
                                      </label>
                                      <select id={`pf-r${r.uid}`} value={r.rest} onChange={r.setRest}>
                                        {r.rests.map((o) => (<option key={o.v} value={o.v}>{o.label}</option>))}</select>
                                    </div>
                                    <div style="display: flex; flex-direction: column; gap: 4px">
                                      <label for={`pf-t${r.uid}`} style="font-size: 14px; font-weight: 700; color: var(--muted)">
                                        Técnica
                                      </label>
                                      <select style="width: 140px" id={`pf-t${r.uid}`} value={r.tech} onChange={r.setTech}>
                                        <option>Normal</option>
                                        <option>Drop set</option>
                                        <option>Rest-pause</option>
                                        <option>Cluster set</option>
                                        <option>Cadência controlada</option>
                                      </select>
                                    </div>
                                  </div>
                                  <div style="display: flex; flex-wrap: wrap; gap: 8px">
                                    {r.canTip && (
                                      <>
                                        <button
                                          onClick={r.editTip}
                                          style="height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); font-weight: 700"
                                        >
                                          + Dica para o aluno
                                        </button>
                                      </>
                                    )}
                                    <button
                                      onClick={r.up}
                                      aria-label="Subir"
                                      disabled={r.first}
                                      style={`width: 44px; height: 44px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); opacity: ${r.upOp}`}
                                    >
                                      ↑
                                    </button>
                                    <button
                                      onClick={r.down}
                                      aria-label="Descer"
                                      disabled={r.last}
                                      style={`width: 44px; height: 44px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); opacity: ${r.downOp}`}
                                    >
                                      ↓
                                    </button>
                                    {r.moves.map((m, mI) => (
                                      <Fragment key={mI}>
                                        <button
                                          onClick={m.go}
                                          aria-label={`Mover para o Treino ${m.L}`}
                                          style="height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); font-weight: 700"
                                        >
                                          → {m.L}
                                        </button>
                                      </Fragment>
                                    ))}
                                    <button
                                      onClick={r.repeat}
                                      style="height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--line); background: var(--card); font-weight: 700"
                                    >
                                      Repetir
                                    </button>
                                    <button
                                      onClick={r.remove}
                                      aria-label={`Remover ${r.n}`}
                                      style="height: 44px; padding: 0 14px; border-radius: 10px; border: none; background: transparent; color: var(--redtext); font-weight: 700"
                                    >
                                      Remover
                                    </button>
                                  </div>
                                </div>
                              </>
                            )}
                          </article>
                        </Fragment>
                      ))}
                    </div>
                    {v.dayHasItems && (
                      <>
                        <button
                          onClick={v.openPick}
                          style="height: 64px; border-radius: 16px; border: 2px dashed #A8A39B; background: transparent; font-weight: 700; font-size: 19px"
                        >
                          + Adicionar exercício ao Treino {v.cur.L}
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
              {v.canSaveAs && (
                <>
                  <div>
                    {v.saveAsClosed && (
                      <>
                        <button
                          onClick={v.openSaveAs}
                          style="height: 48px; padding: 0 20px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; font-size: 17px; white-space: nowrap"
                        >
                          Salvar esta ficha como modelo
                        </button>
                      </>
                    )}
                    {v.saveAsOpen && (
                      <>
                        <div
                          class="exp"
                          style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 16px 20px; display: flex; flex-direction: column; gap: 6px"
                        >
                          <label for="pf-sa" style="font-weight: 700">
                            Nome do modelo
                          </label>
                          <div style="display: flex; flex-wrap: wrap; gap: 10px">
                            <input
                              id="pf-sa"
                              maxlength={40}
                              value={v.saName}
                              onInput={v.setSaName}
                              placeholder="ex.: Pernas para iniciantes"
                              style="flex: 1 1 240px; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                            />
                            <button
                              onClick={v.confirmSaveAs}
                              style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: #161616; color: #FFFFFF; font-weight: 700; font-size: 17px"
                            >
                              Salvar modelo
                            </button>
                            <button
                              onClick={v.closeSaveAs}
                              style="height: 52px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--muted); font-weight: 700; font-size: 17px"
                            >
                              Cancelar
                            </button>
                          </div>
                          {v.saErr && (
                            <>
                              <span role="alert" style="color: var(--redtext); font-weight: 700">
                                {v.saErr}
                              </span>
                            </>
                          )}
                          <span style="color: var(--muted); font-size: 15px">O nome do aluno e as dicas escritas para ele não vão para o modelo.</span>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
              {v.modelActions && (
                <>
                  <div style="display: flex; flex-wrap: wrap; gap: 10px">
                    <button
                      onClick={v.duplicate}
                      style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700"
                    >
                      Duplicar este modelo
                    </button>
                    {v.canDelete && (
                      <>
                        <button
                          onClick={v.removeModel}
                          style="height: 48px; padding: 0 16px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700"
                        >
                          Apagar este modelo
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </section>
            <aside
              class="tot"
              aria-label="Total de repetições por grupo muscular"
              style="flex: 1 1 340px; max-width: 100%; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px"
            >
              <div>
                <h2 style="margin: 0; font-size: 22px; line-height: 1.2">Total de repetições por grupo muscular</h2>
              </div>
              <div style="padding: 12px 14px; border-radius: 12px; background: #161616; color: #FFFFFF; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap">
                <span style="font-weight: 700">{v.dayLetters}</span>
                <span>
                  <b style="font-size: 22px">{v.grand}</b> rep. · {v.grandSets} séries
                </span>
              </div>
              <div style="display: flex; flex-direction: column">
                {v.groups.map((g, gI) => (
                  <Fragment key={gI}>
                    <div class={g.cls} style="padding: 7px 6px; border-radius: 6px; display: flex; flex-direction: column; gap: 4px">
                      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px">
                        <span>
                          <b>{g.label}</b> <span style="font-size: 14px; color: var(--muted)">{g.note}</span>
                        </span>
                        <span style="font-weight: 700; font-size: 18px; white-space: nowrap">{g.total}</span>
                      </div>
                      <div style="height: 6px; border-radius: 3px; background: #EDEAE5; overflow: hidden">
                        <div class="bar" style={`height: 100%; width: ${g.pct}%; background: var(--bar); border-radius: 3px`} />
                      </div>
                      {g.by && (
                        <>
                          <span style="font-size: 14px; color: var(--muted)">{g.by}</span>
                        </>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
              {v.hasLeft && (
                <>
                  <div style="padding: 10px 12px; border-radius: 10px; background: #F4F2EF; font-size: 15px; display: flex; flex-direction: column; gap: 2px">
                    <b>Fora da conta ({v.leftCount})</b>
                    {v.left.map((l, lI) => (
                      <Fragment key={lI}>
                        <span>
                          {l.n}: {l.why}
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </>
              )}
              {v.noneText && (
                <>
                  <p style="margin: 0; font-size: 15px; color: var(--muted)">
                    <b>Sem exercícios:</b> {v.noneText}
                  </p>
                </>
              )}
            </aside>
          </div>
          {v.toast && (
            <>
              <div
                class="toast"
                role="status"
                style="position: sticky; bottom: 16px; z-index: 5; align-self: center; width: 100%; max-width: 620px; min-height: 60px; display: flex; align-items: center; gap: 16px; padding: 8px 10px 8px 18px; border-radius: 14px; background: #161616; color: #FFFFFF; box-shadow: 0 8px 24px rgba(0,0,0,.25)"
              >
                <span style="flex: 1">{v.toast}</span>
                {v.toastUndo && (
                  <>
                    <button
                      onClick={v.undo}
                      style="height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid #FFFFFF; background: transparent; color: #FFFFFF; font-weight: 700"
                    >
                      Desfazer
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </main>
      </>
    )}
  </>
);

export const NovoAluno = ({ v }: { v: V }) => (
  <>
    {v.isNovo && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div>
            <button
              onClick={v.goAlunos}
              style="align-self: flex-start; height: 44px; padding: 0 14px 0 8px; border-radius: 10px; border: none; background: transparent; font-weight: 700; display: flex; align-items: center; gap: 4px; color: var(--muted)"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Alunos
            </button>
            <h1 style="margin: 6px 0 0; font-size: 36px; line-height: 1.1">Novo aluno</h1>
          </div>
          <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 18px">
            <h2 style="margin: 0; font-size: 22px">Sobre o aluno</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 16px 20px">
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-fn" style="font-weight: 700">
                  Nome completo
                </label>
                <input
                  id="pf-fn"
                  value={v.f.name}
                  onInput={v.f.setName}
                  placeholder="ex.: Lúcia Fernandes"
                  maxlength={60}
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.f.errName && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.f.errName}
                    </span>
                  </>
                )}
              </div>
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-fb" style="font-weight: 700">
                  Data de nascimento
                </label>
                <input
                  id="pf-fb"
                  value={v.f.dob}
                  onInput={v.f.setDob}
                  placeholder="dia/mês/ano"
                  inputmode="numeric"
                  maxlength={10}
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.f.errDob && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.f.errDob}
                    </span>
                  </>
                )}
              </div>
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-fw" style="font-weight: 700">
                  WhatsApp
                </label>
                <input
                  id="pf-fw"
                  value={v.f.phone}
                  onInput={v.f.setPhone}
                  placeholder="(00) 00000-0000"
                  inputmode="tel"
                  maxlength={20}
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.f.errPhone && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.f.errPhone}
                    </span>
                  </>
                )}
              </div>
              <div role="group" aria-labelledby="pf-sx" style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <span id="pf-sx" style="font-weight: 700">
                  Sexo
                </span>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; max-width: 420px">
                  {v.f.sexes.map((g, gI) => (
                    <Fragment key={gI}>
                      <button
                        onClick={g.pick}
                        aria-pressed={g.on}
                        style={`height: 52px; border-radius: 12px; border: 2px solid ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700; font-size: 18px`}
                      >
                        {g.label}
                      </button>
                    </Fragment>
                  ))}
                </div>
                {v.f.errSex && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.f.errSex}
                    </span>
                  </>
                )}
              </div>
            </div>
            <div role="group" aria-labelledby="pf-go" style="display: flex; flex-direction: column; gap: 8px">
              <span id="pf-go" style="font-weight: 700">
                Objetivo
              </span>
              <div style="display: flex; flex-wrap: wrap; gap: 8px">
                {v.f.goals.map((g, gI) => (
                  <Fragment key={gI}>
                    <button
                      onClick={g.pick}
                      aria-pressed={g.on}
                      style={`height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700`}
                    >
                      {g.label}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style="flex: none; display: flex; flex-direction: column; gap: 6px">
              <label for="pf-fh" style="font-weight: 700">
                Cuidado de saúde (opcional)
              </label>
              <input
                id="pf-fh"
                value={v.f.note}
                onInput={v.f.setNote}
                placeholder="ex.: Dor no joelho direito"
                maxlength={120}
                autocomplete="off"
                style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
              />
              <span style="color: var(--muted); font-size: 15px">Aparece no topo da ficha. Só os professores veem.</span>
            </div>
            {v.f.askOk && (
              <>
                <div class="exp">
                  <button
                    role="checkbox"
                    aria-checked={v.f.ok}
                    onClick={v.f.toggleOk}
                    style="width: 100%; min-height: 52px; padding: 6px 0; border: none; background: transparent; display: flex; align-items: center; gap: 12px; text-align: left"
                  >
                    <span
                      aria-hidden="true"
                      style={`width: 32px; height: 32px; flex: none; border-radius: 8px; border: 2px solid ${v.f.okBorder}; background: ${v.f.okBg}; color: #FFFFFF; font-weight: 700; font-size: 20px; line-height: 28px; text-align: center`}
                    >
                      {v.f.okMark}
                    </span>
                    <span>O aluno autorizou guardar esta informação de saúde</span>
                  </button>
                  {v.f.errOk && (
                    <>
                      <span role="alert" style="color: var(--redtext); font-weight: 700">
                        {v.f.errOk}
                      </span>
                    </>
                  )}
                </div>
              </>
            )}
          </section>
          <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
            <h2 style="margin: 0; font-size: 22px">Acesso ao app</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 16px 20px">
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-fu" style="font-weight: 700">
                  Usuário
                </label>
                <input
                  id="pf-fu"
                  value={v.f.user}
                  onInput={v.f.setUser}
                  placeholder="nome.sobrenome"
                  maxlength={40}
                  autocapitalize="none"
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.f.errUser && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.f.errUser}
                    </span>
                  </>
                )}
              </div>
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <span style="font-weight: 700">Primeira senha</span>
                <span style="min-height: 52px; display: flex; align-items: center; color: var(--muted)">O painel cria uma e mostra depois de cadastrar.</span>
              </div>
            </div>
          </section>
          <button
            onClick={v.createStu}
            style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; height: 60px; align-self: flex-start; min-width: 240px"
          >
            Cadastrar aluno
          </button>
        </main>
      </>
    )}
  </>
);

export const AlunoProgressoEDados = ({ v }: { v: V }) => (
  <>
    {v.isStuPage && (
      <>
        <main
          class={v.enter}
          style="max-width: 1320px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px; padding-top: 20px"
        >
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px">
            <button
              onClick={v.goAlunos}
              style="align-self: flex-start; height: 44px; padding: 0 14px 0 8px; border-radius: 10px; border: none; background: transparent; font-weight: 700; display: flex; align-items: center; gap: 4px; color: var(--muted)"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Alunos
            </button>
            <div style="flex: 1 1 280px">
              <h1 style="margin: 0; font-size: 32px; line-height: 1.1">{v.stuHead.title}</h1>
              <p style="margin: 4px 0 0; color: var(--muted)">{v.stuHead.sub}</p>
            </div>
          </div>
          <nav aria-label="Partes do aluno" style="display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 2px solid var(--line)">
            {v.subs.map((b, bI) => (
              <Fragment key={bI}>
                <button
                  onClick={b.go}
                  aria-current={b.cur}
                  style={`height: 48px; padding: 0 18px; border: none; border-bottom: 4px solid ${b.line}; margin-bottom: -2px; background: transparent; color: ${b.color}; font-weight: 700; font-size: 18px`}
                >
                  {b.label}
                </button>
              </Fragment>
            ))}
          </nav>
          {v.isProg && (
            <>
              {v.pr.none && (
                <>
                  <div style="background: var(--card); border: 2px dashed #A8A39B; border-radius: 16px; padding: 40px 24px; text-align: center">
                    <div style="font-size: 22px; font-weight: 700">Ainda não treinou pelo app</div>
                    <div style="color: var(--muted); margin-top: 6px">Depois do primeiro treino, a presença e os pesos aparecem aqui.</div>
                  </div>
                </>
              )}
              {v.pr.some && (
                <>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px">
                    <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px">
                      <div style="color: var(--muted)">Último treino</div>
                      <div style="font-size: 26px; font-weight: 700; line-height: 1.2">{v.pr.ago}</div>
                      <div style="color: var(--muted)">{v.pr.lastLine}</div>
                    </div>
                    <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px">
                      <div style="color: var(--muted)">Este mês</div>
                      <div style="font-size: 26px; font-weight: 700; line-height: 1.2">{v.pr.month}</div>
                      <div style="color: var(--muted)">{v.pr.prevMonth}</div>
                    </div>
                  </div>
                  <div class="r2">
                    <div style="display: flex; flex-direction: column; gap: 20px">
                      <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
                        <h2 style="margin: 0; font-size: 22px">Treinos por semana</h2>
                        <div role="img" aria-label={v.pr.weeksAria} style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; align-items: end">
                          {v.pr.weeks.map((w, wI) => (
                            <Fragment key={wI}>
                              <div style="display: flex; flex-direction: column; align-items: center; gap: 4px">
                                <b>{w.n}</b>
                                <span style={`width: 100%; max-width: 44px; height: ${w.h}px; border-radius: 6px 6px 0 0; background: ${w.bg}`} />
                                <span style="font-size: 14px; color: var(--muted)">{w.label}</span>
                              </div>
                            </Fragment>
                          ))}
                        </div>
                        <span style="color: var(--muted); font-size: 15px">Cada coluna é uma semana, pela data da segunda-feira.</span>
                      </section>
                      <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 4px">
                        <h2 style="margin: 0 0 8px; font-size: 22px">Últimos treinos</h2>
                        {v.pr.last.map((l, lI) => (
                          <Fragment key={lI}>
                            <div style="min-height: 56px; display: flex; align-items: center; gap: 14px; border-top: 1px solid var(--line)">
                              <b style="width: 52px; flex: none">{l.date}</b>
                              <span style="flex: 1; display: flex; flex-direction: column">
                                <span>{l.day}</span>
                                <span style="font-size: 15px; color: var(--muted)">{l.did}</span>
                              </span>
                              <span style={`flex: none; padding: 4px 12px; border-radius: 14px; font-weight: 700; font-size: 15px; background: ${l.bg}; color: ${l.fg}`}>
                                {l.feel}
                              </span>
                            </div>
                          </Fragment>
                        ))}
                      </section>
                    </div>
                    <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 4px">
                      <h2 style="margin: 0 0 8px; font-size: 22px">Pesos</h2>
                      {v.pr.loads.map((x, xI) => (
                        <Fragment key={xI}>
                          <div style="border-top: 1px solid var(--line)">
                            <button
                              class="hov"
                              onClick={x.toggle}
                              aria-expanded={x.open}
                              style="width: 100%; min-height: 72px; padding: 8px 4px; border: none; background: transparent; display: flex; align-items: center; gap: 12px; text-align: left"
                            >
                              <span style="width: 52px; height: 52px; flex: none; border-radius: 10px; background: #FFFFFF; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; overflow: hidden">
                                {x.img && (
                                  <>
                                    <img src={x.img} onError={v.imgFail} loading="lazy" decoding="async" alt="" style="width: 100%; height: 100%; object-fit: contain" />
                                  </>
                                )}
                                {x.noImg && (
                                  <>
                                    <svg
                                      width="26"
                                      height="26"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="#777777"
                                      stroke-width="2"
                                      stroke-linecap="round"
                                      aria-hidden="true"
                                    >
                                      <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                                    </svg>
                                  </>
                                )}
                              </span>
                              <span style="flex: 1; display: flex; flex-direction: column">
                                <b style="line-height: 1.25">{x.n}</b>
                                <span style={`font-size: 15px; color: ${x.gc}; font-weight: ${x.gw}`}>{x.gain}</span>
                              </span>
                              <svg width="76" height="32" viewBox="0 0 76 32" fill="none" aria-hidden="true" style="flex: none">
                                <polyline points={x.pts} stroke={x.stroke} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                              </svg>
                              <b style="width: 58px; flex: none; text-align: right; font-size: 20px; white-space: nowrap">{x.now}</b>
                            </button>
                            {x.open && (
                              <>
                                <div class="exp" style="padding: 2px 4px 14px">
                                  <svg viewBox="0 0 420 144" role="img" aria-label={x.chart.aria} style="display: block; width: 100%; max-width: 480px; margin: 0 auto">
                                    <polyline
                                      points={x.chart.pts}
                                      fill="none"
                                      style="stroke: var(--red)"
                                      stroke-width="3"
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                    />
                                    {x.chart.dots.map((p, pI) => (
                                      <Fragment key={pI}>
                                        <g>
                                          <circle cx={p.x} cy={p.y} r="7" style="fill: var(--red); stroke: var(--card)" stroke-width="2" />
                                          <text x={p.x} y={p.ty} text-anchor="middle" style="fill: var(--text); font-weight: 700; font-size: 18px">
                                            {p.k}
                                          </text>
                                          <text x={p.x} y="138" text-anchor="middle" style="fill: var(--muted); font-size: 15px">
                                            {p.d}
                                          </text>
                                        </g>
                                      </Fragment>
                                    ))}
                                  </svg>
                                </div>
                              </>
                            )}
                          </div>
                        </Fragment>
                      ))}
                    </section>
                  </div>
                </>
              )}
            </>
          )}
          {v.isDados && (
            <>
              {v.stuOff && (
                <>
                  <div style="padding: 12px 12px 12px 18px; border-radius: 12px; background: #161616; color: #FFFFFF; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px">
                    <span style="flex: 1 1 260px">
                      <b>Aluno desativado.</b> Não entra no app. A ficha e o histórico estão guardados.
                    </span>
                    <button
                      onClick={v.reactivate}
                      style="height: 44px; padding: 0 16px; border-radius: 10px; border: 2px solid #FFFFFF; background: transparent; color: #FFFFFF; font-weight: 700"
                    >
                      Reativar aluno
                    </button>
                  </div>
                </>
              )}
              <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 18px">
                <h2 style="margin: 0; font-size: 22px">Sobre o aluno</h2>
                <div style="display: flex; flex-wrap: wrap; gap: 16px 20px">
                  <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                    <label for="pf-fn" style="font-weight: 700">
                      Nome completo
                    </label>
                    <input
                      id="pf-fn"
                      value={v.f.name}
                      onInput={v.f.setName}
                      placeholder="ex.: Lúcia Fernandes"
                      maxlength={60}
                      autocomplete="off"
                      style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                    />
                    {v.f.errName && (
                      <>
                        <span role="alert" style="color: var(--redtext); font-weight: 700">
                          {v.f.errName}
                        </span>
                      </>
                    )}
                  </div>
                  <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                    <label for="pf-fb" style="font-weight: 700">
                      Data de nascimento
                    </label>
                    <input
                      id="pf-fb"
                      value={v.f.dob}
                      onInput={v.f.setDob}
                      placeholder="dia/mês/ano"
                      inputmode="numeric"
                      maxlength={10}
                      autocomplete="off"
                      style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                    />
                    {v.f.errDob && (
                      <>
                        <span role="alert" style="color: var(--redtext); font-weight: 700">
                          {v.f.errDob}
                        </span>
                      </>
                    )}
                  </div>
                  <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                    <label for="pf-fw" style="font-weight: 700">
                      WhatsApp
                    </label>
                    <input
                      id="pf-fw"
                      value={v.f.phone}
                      onInput={v.f.setPhone}
                      placeholder="(00) 00000-0000"
                      inputmode="tel"
                      maxlength={20}
                      autocomplete="off"
                      style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                    />
                    {v.f.errPhone && (
                      <>
                        <span role="alert" style="color: var(--redtext); font-weight: 700">
                          {v.f.errPhone}
                        </span>
                      </>
                    )}
                  </div>
                  <div role="group" aria-labelledby="pf-sx" style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                    <span id="pf-sx" style="font-weight: 700">
                      Sexo
                    </span>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; max-width: 420px">
                      {v.f.sexes.map((g, gI) => (
                        <Fragment key={gI}>
                          <button
                            onClick={g.pick}
                            aria-pressed={g.on}
                            style={`height: 52px; border-radius: 12px; border: 2px solid ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700; font-size: 18px`}
                          >
                            {g.label}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                    {v.f.errSex && (
                      <>
                        <span role="alert" style="color: var(--redtext); font-weight: 700">
                          {v.f.errSex}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div role="group" aria-labelledby="pf-go" style="display: flex; flex-direction: column; gap: 8px">
                  <span id="pf-go" style="font-weight: 700">
                    Objetivo
                  </span>
                  <div style="display: flex; flex-wrap: wrap; gap: 8px">
                    {v.f.goals.map((g, gI) => (
                      <Fragment key={gI}>
                        <button
                          onClick={g.pick}
                          aria-pressed={g.on}
                          style={`height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700`}
                        >
                          {g.label}
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style="flex: none; display: flex; flex-direction: column; gap: 6px">
                  <label for="pf-fh" style="font-weight: 700">
                    Cuidado de saúde (opcional)
                  </label>
                  <input
                    id="pf-fh"
                    value={v.f.note}
                    onInput={v.f.setNote}
                    placeholder="ex.: Dor no joelho direito"
                    maxlength={120}
                    autocomplete="off"
                    style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                  />
                  <span style="color: var(--muted); font-size: 15px">Aparece no topo da ficha. Só os professores veem.</span>
                </div>
                {v.f.askOk && (
                  <>
                    <div class="exp">
                      <button
                        role="checkbox"
                        aria-checked={v.f.ok}
                        onClick={v.f.toggleOk}
                        style="width: 100%; min-height: 52px; padding: 6px 0; border: none; background: transparent; display: flex; align-items: center; gap: 12px; text-align: left"
                      >
                        <span
                          aria-hidden="true"
                          style={`width: 32px; height: 32px; flex: none; border-radius: 8px; border: 2px solid ${v.f.okBorder}; background: ${v.f.okBg}; color: #FFFFFF; font-weight: 700; font-size: 20px; line-height: 28px; text-align: center`}
                        >
                          {v.f.okMark}
                        </span>
                        <span>O aluno autorizou guardar esta informação de saúde</span>
                      </button>
                      {v.f.errOk && (
                        <>
                          <span role="alert" style="color: var(--redtext); font-weight: 700">
                            {v.f.errOk}
                          </span>
                        </>
                      )}
                    </div>
                  </>
                )}
              </section>
              <button
                onClick={v.saveStu}
                disabled={v.f.clean}
                style={`height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; align-self: flex-start; min-width: 200px; background: ${v.f.saveBg}; color: ${v.f.saveFg}`}
              >
                {v.f.saveLabel}
              </button>
              {v.stuOn && (
                <>
                  <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 12px">
                    <h2 style="margin: 0; font-size: 22px">Acesso ao app</h2>
                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px">
                      <span style="flex: 1 1 220px; font-size: 18px">
                        Usuário: <b>{v.f.user}</b>
                      </span>
                      <button
                        onClick={v.resetStu}
                        style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                      >
                        Criar senha nova
                      </button>
                      {v.askNo && (
                        <>
                          <button
                            onClick={v.askOff}
                            style="height: 48px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700; white-space: nowrap"
                          >
                            Desativar aluno
                          </button>
                        </>
                      )}
                    </div>
                    {v.askYes && (
                      <>
                        <div
                          class="exp"
                          role="group"
                          aria-label="Confirmar"
                          style="padding: 14px 16px; border-radius: 12px; background: var(--redsoft); display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px"
                        >
                          <span style="flex: 1 1 260px">
                            <b>Desativar {v.stuFirst}?</b> No app, o aluno vê um recado para falar com a academia. Nada é apagado, e dá para reativar depois.
                          </span>
                          <button
                            onClick={v.doOff}
                            style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; height: 48px; font-size: 16px"
                          >
                            Sim, desativar
                          </button>
                          <button
                            onClick={v.askCancel}
                            style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                          >
                            Cancelar
                          </button>
                        </div>
                      </>
                    )}
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </>
    )}
  </>
);

export const Exercicios = ({ v }: { v: V }) => (
  <>
    {v.isExs && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 24px">
            <div style="flex: 1 1 400px">
              <h1 style="margin: 0; font-size: 36px; line-height: 1.1">Exercícios</h1>
              <p style="margin: 6px 0 0; color: var(--muted); font-size: 17px">O catálogo que os professores usam para montar as fichas.</p>
            </div>
            <button
              onClick={v.newEx}
              style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap"
            >
              + Novo exercício
            </button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px">
            <label for="pf-xq" style="font-weight: 700">
              Procurar exercício
            </label>
            <input
              id="pf-xq"
              value={v.xq}
              onInput={v.setXq}
              placeholder="ex.: supino, rosca, leg press"
              style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
            />
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            {v.xChips.map((g, gI) => (
              <Fragment key={gI}>
                <button
                  onClick={g.pick}
                  aria-pressed={g.on}
                  style={`height: 44px; padding: 0 14px; border-radius: 22px; border: 2px ${g.dash} ${g.border}; background: ${g.bg}; color: ${g.color}; font-weight: 700`}
                >
                  {g.label}
                </button>
              </Fragment>
            ))}
          </div>
          <div style="background: var(--card); border-radius: 16px; border: 1px solid var(--line); overflow: hidden">
            {v.xRows.map((x, xI) => (
              <Fragment key={xI}>
                <button
                  class="hov"
                  onClick={x.open}
                  style={`width: 100%; min-height: 76px; padding: 10px 20px; border: none; border-bottom: 1px solid var(--line); background: var(--card); display: flex; align-items: center; gap: 16px; text-align: left; opacity: ${x.op}`}
                >
                  <span style="width: 56px; height: 56px; flex: none; border-radius: 10px; background: #FFFFFF; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; overflow: hidden">
                    {x.img && (
                      <>
                        <img src={x.img} onError={v.imgFail} loading="lazy" decoding="async" alt="" style="width: 100%; height: 100%; object-fit: contain" />
                      </>
                    )}
                    {x.noImg && (
                      <>
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#777777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                          <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                        </svg>
                      </>
                    )}
                  </span>
                  <span style="flex: 1; display: flex; flex-direction: column">
                    <b style="font-size: 18px; line-height: 1.25">{x.n}</b>
                    <span style="color: var(--muted)">{x.sub}</span>
                  </span>
                  {x.tag && (
                    <>
                      <span style="flex: none; padding: 6px 12px; border-radius: 16px; background: #FFF1CC; color: #3F3200; font-weight: 700; font-size: 15px">
                        {x.tag}
                      </span>
                    </>
                  )}
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#4D4D4D"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    aria-hidden="true"
                    style="flex: none"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </Fragment>
            ))}
            {v.xEmpty && (
              <>
                <p style="margin: 0; padding: 24px 20px; color: var(--muted)">Nenhum exercício encontrado.</p>
              </>
            )}
          </div>
          <p style="margin: 0; color: var(--muted); font-size: 15px">{v.xMore}</p>
        </main>
      </>
    )}
  </>
);

export const EditarExercicio = ({ v }: { v: V }) => (
  <>
    {v.isExEdit && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div>
            <button
              onClick={v.goExs}
              style="align-self: flex-start; height: 44px; padding: 0 14px 0 8px; border-radius: 10px; border: none; background: transparent; font-weight: 700; display: flex; align-items: center; gap: 4px; color: var(--muted)"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Exercícios
            </button>
            <h1 style="margin: 6px 0 0; font-size: 36px; line-height: 1.1">{v.xe.title}</h1>
          </div>
          <div class="r2">
            <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
              <div style="aspect-ratio: 4 / 3; border-radius: 12px; border: 1px solid var(--line); background: #FFFFFF; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; overflow: hidden">
                {v.xe.img && (
                  <>
                    <img src={v.xe.img} alt={`Animação de ${v.xe.n}`} style="width: 100%; height: 100%; object-fit: contain" />
                  </>
                )}
                {v.xe.noImg && (
                  <>
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#777777" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                      <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                    </svg>
                    <span style="color: #4D4D4D">Ainda sem animação</span>
                  </>
                )}
              </div>
              {v.xe.noImg && <p style="margin: 0; color: var(--muted)">A animação é colocada por quem cuida do app. O exercício já pode ser usado sem ela.</p>}
</section>
            <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px">
              <div style="flex: none; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-xn" style="font-weight: 700">
                  Nome
                </label>
                <input
                  id="pf-xn"
                  value={v.xe.n}
                  onInput={v.xe.setN}
                  placeholder="ex.: Mesa flexora unilateral"
                  maxlength={60}
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.xe.err && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.xe.err}
                    </span>
                  </>
                )}
              </div>
              <div style="display: flex; flex-direction: column; gap: 6px">
                <label for="pf-xg" style="font-weight: 700">
                  Grupo muscular
                </label>
                <select id="pf-xg" value={v.xe.g} onChange={v.xe.setG} style="height: 52px; font-size: 18px">
                  {v.xe.groups.map((o, oI) => (
                    <Fragment key={oI}>
                      <option value={o.v}>{o.label}</option>
                    </Fragment>
                  ))}
                </select>
                <span style="color: var(--muted); font-size: 15px">{v.xe.gHint}</span>
              </div>
              <button
                role="switch"
                aria-checked={v.xe.loadS.on}
                onClick={v.xe.toggleLoad}
                style="width: 100%; min-height: 60px; padding: 8px 0; border: none; background: transparent; display: flex; align-items: center; gap: 16px; text-align: left"
              >
                <span style="flex: 1; display: flex; flex-direction: column">
                  <b style="font-size: 18px">Usa peso</b>
                  <span style="color: var(--muted)">{v.xe.loadSub}</span>
                </span>
                <span
                  aria-hidden="true"
                  style={`width: 56px; height: 32px; flex: none; border-radius: 16px; padding: 4px; background: ${v.xe.loadS.bg}; display: flex; justify-content: ${v.xe.loadS.pos}; transition: background-color .2s ease`}
                >
                  <span style="width: 24px; height: 24px; border-radius: 12px; background: #FFFFFF" />
                </span>
              </button>
              {v.xe.old && (
                <>
                  <button
                    role="switch"
                    aria-checked={v.xe.showS.on}
                    onClick={v.xe.toggleShow}
                    style="width: 100%; min-height: 60px; padding: 8px 0; border: none; background: transparent; display: flex; align-items: center; gap: 16px; text-align: left"
                  >
                    <span style="flex: 1; display: flex; flex-direction: column">
                      <b style="font-size: 18px">Aparece no catálogo</b>
                      <span style="color: var(--muted)">{v.xe.showSub}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      style={`width: 56px; height: 32px; flex: none; border-radius: 16px; padding: 4px; background: ${v.xe.showS.bg}; display: flex; justify-content: ${v.xe.showS.pos}; transition: background-color .2s ease`}
                    >
                      <span style="width: 24px; height: 24px; border-radius: 12px; background: #FFFFFF" />
                    </span>
                  </button>
                </>
              )}
            </section>
          </div>
          <button
            onClick={v.xe.save}
            disabled={v.xe.clean}
            style={`height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; align-self: flex-start; min-width: 220px; background: ${v.xe.saveBg}; color: ${v.xe.saveFg}`}
          >
            {v.xe.saveLabel}
          </button>
        </main>
      </>
    )}
  </>
);

export const Academia = ({ v }: { v: V }) => (
  <>
    {v.isGym && (
      <>
        <main class={v.enter} style="max-width: 980px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div>
            <h1 style="margin: 0; font-size: 36px; line-height: 1.1">Academia</h1>
            <p style="margin: 6px 0 0; color: var(--muted); font-size: 17px">Só o dono vê esta parte.</p>
          </div>
          <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; overflow: hidden">
            <div style="padding: 16px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
              <h2 style="margin: 0; font-size: 22px; flex: 1 1 200px">Professores</h2>
              {v.tClosed && (
                <>
                  <button
                    onClick={v.openT}
                    style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                  >
                    + Novo professor
                  </button>
                </>
              )}
            </div>
            {v.tOpen && (
              <>
                <div class="exp" style="padding: 4px 20px 20px; display: flex; flex-direction: column; gap: 14px">
                  <div style="display: flex; flex-wrap: wrap; gap: 14px 20px">
                    <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                      <label for="pf-tn" style="font-weight: 700">
                        Nome
                      </label>
                      <input
                        id="pf-tn"
                        value={v.tName}
                        onInput={v.setTName}
                        placeholder="ex.: Marcos Vieira"
                        maxlength={40}
                        autocomplete="off"
                        style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                      />
                      {v.tErr && (
                        <>
                          <span role="alert" style="color: var(--redtext); font-weight: 700">
                            {v.tErr}
                          </span>
                        </>
                      )}
                    </div>
                    <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                      <label for="pf-tw" style="font-weight: 700">
                        WhatsApp
                      </label>
                      <input
                        id="pf-tw"
                        value={v.tPhone}
                        onInput={v.setTPhone}
                        placeholder="(00) 00000-0000"
                        inputmode="tel"
                        maxlength={20}
                        autocomplete="off"
                        style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                      />
                    </div>
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 10px">
                    <button
                      onClick={v.addT}
                      style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap"
                    >
                      Cadastrar professor
                    </button>
                    <button
                      onClick={v.closeT}
                      style="height: 48px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700; white-space: nowrap; height: 52px; color: var(--muted)"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </>
            )}
            {v.teachers.map((p, pI) => (
              <Fragment key={pI}>
                <div style="border-top: 1px solid var(--line)">
                  <div style="min-height: 76px; padding: 12px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px">
                    <span style="flex: 1 1 220px; display: flex; flex-direction: column">
                      <b style={`font-size: 18px; color: ${p.nc}`}>{p.name}</b>
                      <span style="color: var(--muted)">{p.sub}</span>
                    </span>
                    {p.canReset && (
                      <>
                        <button
                          onClick={p.reset}
                          aria-label={`Criar senha nova para ${p.name}`}
                          style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                        >
                          Criar senha nova
                        </button>
                      </>
                    )}
                    {p.canOff && (
                      <>
                        <button
                          onClick={p.ask}
                          aria-label={`Desativar ${p.name}`}
                          style="height: 48px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700; white-space: nowrap"
                        >
                          Desativar
                        </button>
                      </>
                    )}
                    {p.off && (
                      <>
                        <button
                          onClick={p.on}
                          aria-label={`Reativar ${p.name}`}
                          style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                        >
                          Reativar
                        </button>
                      </>
                    )}
                  </div>
                  {p.asking && (
                    <>
                      <div
                        class="exp"
                        style="margin: 0 20px 16px; padding: 14px 16px; border-radius: 12px; background: var(--redsoft); display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px"
                      >
                        <span style="flex: 1 1 260px">
                          <b>Desativar {p.name}?</b> Sai do painel na hora. As fichas que fez continuam com os alunos.
                        </span>
                        <button
                          onClick={p.doOff}
                          style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; height: 48px; font-size: 16px"
                        >
                          Sim, desativar
                        </button>
                        <button
                          onClick={v.askCancel}
                          style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap"
                        >
                          Cancelar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </Fragment>
            ))}
          </section>
          <section style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px">
            <div>
              <h2 style="margin: 0; font-size: 22px">WhatsApp no app do aluno</h2>
              <p style="margin: 4px 0 0; color: var(--muted)">Recebe as dúvidas, os pedidos de senha nova e os recados de quem está com o acesso pausado.</p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 16px 20px">
              <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 6px">
                <label for="pf-g1" style="font-weight: 700">
                  Número da academia
                </label>
                <input
                  id="pf-g1"
                  value={v.gy.prof}
                  onInput={v.gy.setProf}
                  placeholder="(00) 00000-0000"
                  inputmode="tel"
                  maxlength={20}
                  autocomplete="off"
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
                />
                {v.gy.e1 && (
                  <>
                    <span role="alert" style="color: var(--redtext); font-weight: 700">
                      {v.gy.e1}
                    </span>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={v.gy.save}
              disabled={v.gy.clean}
              style={`height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; align-self: flex-start; min-width: 200px; background: ${v.gy.saveBg}; color: ${v.gy.saveFg}`}
            >
              {v.gy.saveLabel}
            </button>
          </section>
        </main>
      </>
    )}
  </>
);

export const MinhaConta = ({ v }: { v: V }) => (
  <>
    {v.isAcct && (
      <>
        <main class={v.enter} style="max-width: 620px; margin: 0 auto; padding: 32px max(16px, 3vw) 48px; display: flex; flex-direction: column; gap: 20px">
          <div>
            <h1 style="margin: 0; font-size: 36px; line-height: 1.1">Minha conta</h1>
            <p style="margin: 6px 0 0; color: var(--muted); font-size: 17px">
              {v.userName} · usuário <b>{v.userLogin}</b>
            </p>
          </div>
          <form
            onSubmit={v.ac.save}
            style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px"
          >
            <h2 style="margin: 0; font-size: 22px">Mudar minha senha</h2>
            <div style="display: flex; flex-direction: column; gap: 6px">
              <label for="pf-a1" style="font-weight: 700">
                Senha atual
              </label>
              <input
                id="pf-a1"
                type="password"
                autocomplete="current-password"
                value={v.ac.a}
                onInput={v.ac.setA}
                style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px"
              />
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px">
              <label for="pf-a2" style="font-weight: 700">
                Senha nova
              </label>
              <div style="display: flex; gap: 10px">
                <input
                  id="pf-a2"
                  type={v.ac.type}
                  autocomplete="new-password"
                  value={v.ac.b}
                  onInput={v.ac.setB}
                  style="width: 100%; height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px; flex: 1"
                />
                <button
                  type="button"
                  onClick={v.ac.toggle}
                  aria-pressed={v.ac.show}
                  style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap; height: 52px; min-width: 96px"
                >
                  {v.ac.showLabel}
                </button>
              </div>
              <span role="status" style={`font-size: 15px; font-weight: 700; color: ${v.ac.color}`}>
                {v.ac.hint}
              </span>
            </div>
            <button
              type="submit"
              style="height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px; white-space: nowrap; align-self: flex-start"
            >
              Salvar senha
            </button>
          </form>
        </main>
      </>
    )}
  </>
);

export const AvisoEAcessoCriado = ({ v }: { v: V }) => (
  <>
    {v.msg && (
      <>
        <div style="position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 8; display: flex; justify-content: center; pointer-events: none">
          <div
            class="toast"
            role="status"
            style="max-width: 620px; padding: 16px 20px; border-radius: 14px; background: #161616; color: #FFFFFF; box-shadow: 0 8px 24px rgba(0,0,0,.25)"
          >
            {v.msg}
          </div>
        </div>
      </>
    )}
    {v.hasCred && (
      <>
        <div style="position: fixed; inset: 0; z-index: 9; background: rgba(0,0,0,.55); padding: 16px; display: flex; overflow-y: auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-ct"
            class="toast"
            style="margin: auto; width: 100%; max-width: 520px; background: var(--card); border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 16px"
          >
            <h2 id="pf-ct" style="margin: 0; font-size: 26px; line-height: 1.2">
              {v.cr.title}
            </h2>
            <div style="border-radius: 14px; background: var(--bg); padding: 14px 18px; display: flex; flex-wrap: wrap; gap: 10px 28px">
              <div>
                <div style="color: var(--muted)">Usuário</div>
                <b style="font-size: 22px; overflow-wrap: anywhere">{v.cr.user}</b>
              </div>
              <div>
                <div style="color: var(--muted)">{v.cr.passLabel}</div>
                <b style="font-size: 22px">{v.cr.pass}</b>
              </div>
            </div>
            <p style="margin: 0; color: var(--muted)">Mande agora: esta senha não aparece de novo.</p>
            {v.cr.phone && (
              <>
                <a
                  ref={v.credRef}
                  href={v.cr.href} target="_blank" rel="noopener noreferrer"
                  
                  style="min-height: 56px; border-radius: 12px; background: var(--ok); color: #FFFFFF; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 700; font-size: 18px; text-decoration: none"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
                  </svg>
                  Mandar pelo WhatsApp
                </a>
              </>
            )}
            <button
              onClick={v.cr.copy}
              style="height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); font-weight: 700; white-space: nowrap; height: 52px"
            >
              {v.cr.copyLabel}
            </button>
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px">
              {v.cr.isNew && (
                <>
                  <button
                    onClick={v.cr.plan}
                    style="height: 48px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700; white-space: nowrap; color: var(--text); text-decoration: underline"
                  >
                    Montar a ficha
                  </button>
                </>
              )}
              <button
                onClick={v.cr.close}
                style="height: 48px; padding: 0 14px; border-radius: 12px; border: none; background: transparent; color: var(--redtext); font-weight: 700; white-space: nowrap; color: var(--muted)"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      </>
    )}
  </>
);
