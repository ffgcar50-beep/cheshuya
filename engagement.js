(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const items = Array.isArray(window.SPECIES) ? window.SPECIES.filter(s=>s && s.id && s.name) : [];
  const byId = new Map(items.map(item=>[item.id,item]));
  const copy = window.QUIZ_DATA || {};
  const questions = Array.isArray(copy.questions) ? copy.questions.filter(q=>q && typeof q.question==='string' && Array.isArray(q.options) && q.options.length===3 && new Set(q.options).size===3 && q.options.every(id=>byId.has(id)) && q.options.includes(q.correctId) && typeof q.explanation==='string') : [];
  const make=(tag,cls='',value='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el;};
  function picture(item,cls) {
    const box=make('div',cls);
    const file=item?.photo?.file;
    if(typeof file==='string' && /^images-[a-z0-9_-]+\.(jpg|jpeg|png|webp|avif)$/i.test(file)) {
      const img=make('img');
      img.alt='';
      img.loading='lazy';
      img.decoding='async';
      img.width=360;img.height=240;
      img.addEventListener('error',()=>{box.replaceChildren(make('p','photo-fallback','Фото недоступно'));},{once:true});
      img.src=file;
      box.append(img);
    } else box.append(make('p','photo-fallback','Фото недоступно'));
    return box;
  }
  let questionIndex=0,score=0,answered=false;
  const options=$('quiz-options'),next=$('quiz-next'),feedback=$('quiz-feedback'),game=$('quiz-game'),result=$('quiz-result');
  function showQuestion(focus=false) {
    const q=questions[questionIndex];
    if(!q) return;
    answered=false;
    game.hidden=false;result.hidden=true;
    $('quiz-progress').textContent='Вопрос '+(questionIndex+1)+' из '+questions.length;
    $('quiz-question').textContent=q.question;
    feedback.hidden=true;feedback.replaceChildren();delete feedback.dataset.result;
    next.hidden=true;
    next.textContent=questionIndex===questions.length-1?(copy.finish||'Посмотреть результат'):(copy.next||'Следующий вопрос');
    const buttons=q.options.map(id=>{
      const item=byId.get(id);
      const button=make('button','quiz-option');
      button.type='button';button.dataset.answer=id;
      button.setAttribute('aria-pressed','false');
      button.append(picture(item,'quiz-photo'),make('span','quiz-option-name',item.name));
      if(item.photo && item.photo.wildStatus!=='wild') button.append(make('small','photo-exception',item.photo.wildStatus==='captive'?'Фото в неволе':'Условия съёмки неизвестны'));
      return button;
    });
    options.replaceChildren(...buttons);
    if(focus) $('quiz-question').focus();
  }
  function recordAnswer(button) {
    const q=questions[questionIndex];
    if(answered||!q||!q.options.includes(button.dataset.answer)) return;
    answered=true;
    const correct=button.dataset.answer===q.correctId;
    if(correct) score++;
    for(const option of options.querySelectorAll('button')) {
      const selected=option===button;
      option.setAttribute('aria-pressed',String(selected));
      option.setAttribute('aria-disabled','true');
      if(!selected) option.tabIndex=-1;
      if(option.dataset.answer===q.correctId) { option.dataset.result='correct'; option.append(make('small','quiz-outcome',selected?'Верно':'Правильный ответ')); }
      else if(selected) { option.dataset.result='incorrect'; option.append(make('small','quiz-outcome','Неверно — ваш ответ')); }
    }
    feedback.dataset.result=correct?'correct':'incorrect';feedback.hidden=false;
    feedback.append(make('strong','',correct?(copy.correct||'Верно!'):(copy.incorrect||'Неверно.')),document.createTextNode(' '+q.explanation));
    next.hidden=false;
  }
  options.addEventListener('click',event=>{
    const button=event.target.closest('.quiz-option');
    if(button&&options.contains(button)) recordAnswer(button);
  });
  next.addEventListener('click',()=>{
    if(!answered) return;
    if(questionIndex+1<questions.length) {
      questionIndex++;
      showQuestion(true);
    } else {
      game.hidden=true;
      result.hidden=false;
      $('quiz-score').textContent=score+' из '+questions.length+' правильных ответов.';
      $('quiz-result-title').focus();
    }
  });
  $('quiz-restart').addEventListener('click',()=>{questionIndex=0;score=0;showQuestion(true);});
  if(questions.length){showQuestion();$('quiz-fallback').hidden=true;}
  else {game.hidden=true;}
})();
