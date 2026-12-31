// Keep attribution with each project. Only label material as used when it
// appears in the original project, report or presentation.
window.Science=(()=>{
 const sources={
  aibo:['Tool I used','Wharton Generative AI Labs · AIBO','https://gail.wharton.upenn.edu/research-and-insights/prompting-research-itself/'],
  nist:['Method cited in my pilot','NIST · Statistical models for AI evaluation','https://www.nist.gov/publications/expanding-ai-evaluation-toolbox-statistical-models'],
  aria:['Method cited in my pilot','NIST · ARIA pilot evaluation report','https://www.nist.gov/publications/assessing-risks-and-impacts-ai-aria-pilot-evaluation-report'],
  judge:['Related research','Zheng et al. · Evaluating LLM judges, 2023','https://arxiv.org/abs/2306.05685'],
  training:['Study from my talk','Wong & Qiu · Think first, ChatGPT later, 2026','https://link.springer.com/article/10.1007/s10648-026-10118-7'],
  aroma:['My co-invention','General Mills · Aroma device applications, 2024','https://patents.google.com/patent/US20240382643A1/en'],
  sensors:['Study I co-authored','Curion & General Mills · In-home sensors, SSP 2024','https://curioninsights.com/resources/article/use-of-sensors-to-track-usage-and-behaviors-of-a-better-for-you-product/'],
  voice:['Abstract I co-authored','Voice feedback with families · Pangborn 2023','https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4550095'],
  crunch:['Study behind this sound test','Zampini & Spence · Sound and crispness, 2004','https://doi.org/10.1111/j.1745-459x.2004.080403.x'],
  milk:['Related research','Journal of Texture Studies · Cereal in milk','https://doi.org/10.1111/jtxs.12666'],
  contrast:['Related research','Lord, Lepper & Preston · Considering the opposite, 1984','https://pubmed.ncbi.nlm.nih.gov/6527215/'],
  scenarios:['Related method','Schoemaker · Scenario planning, 1995','https://shop.sloanreview.mit.edu/store/scenario-planning-a-tool-for-strategic-thinking'],
  tone:['Related research','Barcelos, Dantas & Sénécal · Brand voice on social media','https://www.sciencedirect.com/science/article/pii/S1094996817300579'],
  type:['Related research','Childers & Jass · Typography and brand perception, 2002','https://www.sciencedirect.com/science/article/pii/S1057740802702271'],
  playtest:['My design record','Corporate Sabotage · Three rounds of blind playtesting','https://github.com/janvi618/corporate-sabotage/pull/2'],
  safety:['Related research','Edmondson · Psychological safety and team learning, 1999','https://doi.org/10.2307/2666999'],
  adoption:['Related research','Davis · Usefulness, ease of use and adoption, 1989','https://doi.org/10.2307/249008'],
  summary:['Related research','Maynez et al. · Faithfulness in summarization, 2020','https://aclanthology.org/2020.acl-main.173/'],
  journal:['Related research','Fischhoff · Hindsight and judgment, 1975','https://pmc.ncbi.nlm.nih.gov/articles/PMC1743746/'],
  hiking:['Related research','Buehler, Griffin & Ross · The planning fallacy, 1994','https://doi.org/10.1037/0022-3514.67.3.366'],
  costs:['Study behind the hidden total','Scheibehenne · Estimating a grocery bill, 2019','https://doi.org/10.1037/dec0000089'],
  learning:['Related research','Roediger & Karpicke · Practice tests and memory, 2006','https://pubmed.ncbi.nlm.nih.gov/16507066/'],
  choice:['Related research','Hoffman, Signorini & Simons · Rating vs. choosing foods, 2025','https://pubmed.ncbi.nlm.nih.gov/41074379/'],
  model:['Method guide','scikit-learn · Testing a model on unseen examples','https://scikit-learn.org/stable/modules/cross_validation.html']
 }
 // Project, question, explanation, experiment to try, references, route.
 const notes={
  evaluation:['AI evaluation','Would two people give it the same score?',
   'I ran two prompts twice on each of three briefs. That gave me twelve responses, but still only three different problems. In a separate comparison of six cases, two reviewers agreed exactly on decision readiness just twice.',
   'Switch the criterion. The same six cases get a different gap between human and AI ratings. Before widening the test, I’d agree on an example of a genuinely decision-ready idea.',['aibo','nist','aria'],'evaluation'],
  judge:['You vs. the AI judge','What would change your verdict?',
   'This game uses preset scores. In my real pilot I compared a model with two independent reviewers. A score can hide disagreements about what the question means.',
   'Write down one reason for your rating before the reveal. Would you still give the same score if the pitch were shorter?',['judge','nist'],'judge'],
  signals:['AI summaries','Does the recommendation follow from the evidence?',
   'An AI summary can add claims that the source never made. In this fictional example, three people say “too sweet” for three different reasons. Even a correct quote can support a poor recommendation.',
   'Try to find a comment that justifies changing the entire recipe. What else could you test?',['summary'],'signals'],
  critic:['Teach the AI','How much does one example matter?',
   'A small logistic regression runs in your browser. It learns from four recipes you label, then scores a fifth. Four examples can tell you very little about how well it will perform on new recipes.',
   'Reverse one label. See how far the score moves, then try a different label. The score reflects your examples, not a sales forecast.',['model'],'critic'],
  frontier:['Cereal Kingdom & AI Bingo','What sticks when the AI goes away?',
   'I shared a study of 196 students in my AI Frontier talk. Free use of ChatGPT helped most on the first task. On a new task without AI, the group who had generated their own ideas before consulting ChatGPT did best.',
   'Try an AI Bingo prompt after making a first draft yourself. Tomorrow, try a new problem without the tool. The paper studied creative tasks, not this game.',['training'],'frontier'],
  monday:['The Monday test','What does a second visit tell us?',
   'Adoption research distinguishes how useful a tool feels from how easy it is to use. I’d look at both. Someone might like an AI draft and still lose an hour checking every quote.',
   'Watch one person complete the same task twice. Track time spent checking the output as well as time spent writing it.',['adoption'],'mondaytest'],
  sabotage:['Corporate Sabotage','Who will still tell you the bad news?',
   'In a study of 51 teams, psychological safety was associated with learning behavior. In my game, forcing a decision can cost trust. I chose the point values to make the tradeoff visible. The full game went through three rounds of blind playtesting.',
   'Replay the same decision. Ask for evidence before acting this time. Which facts become available?',['playtest','safety'],'sabotage'],
  scout:['Scout','What else explains the lights at 5 a.m.?',
   'A baker could be preparing dough hours before the shop opens. Experiments on judgment suggest that deliberately considering the opposite can reduce bias.',
   'Read the review first. Then add the job post and newsletter separately. Which clue can establish opening hours, and for how long?',['contrast'],'scout'],
  sentinel:['Sentinel','When would your best move stop working?',
   'Scenario planning explores plausible futures. Here the bakery numbers are fictional. Opening early adds $60 in daily costs. With $3 left per extra sale, the twentieth order covers those costs.',
   'Try 18, 20 and 22 orders. Now try preorders with the same demand. What changed the answer?',['scenarios'],'sentinel'],
  snatch:['Snatch','Can the same offer sound like a different bakery?',
   'Researchers have studied both how a brand speaks and what its typeface suggests. A more conversational voice can work differently depending on why someone visits a brand’s page.',
   'Keep the offer fixed and switch only the voice. To test it with people, show each person one version at random and ask what they expect from the bakery.',['tone','type'],'snatch'],
  journal:['j-stack · Decision journal','Did I really see that coming?',
   'Knowing the outcome can make it seem more predictable in hindsight. My decision journal preserves the reasons and confidence I had when I made the call.',
   'Write down your prediction and one thing that would change your mind. After the result, reconstruct the prediction from memory before reading your original.',['journal'],'!github'],
  studio:['Breakfast studio','Would you actually pick it?',
   'Rating a recipe on its own and choosing between two breakfasts ask different questions. The three voices here are scripted so you can explore their tradeoffs. Nobody tasted these recipes.',
   'Make two concepts with the same flavor and a different texture. Ask a friend to rate each, then choose one for a rushed commute.',['choice'],'studio'],
  crunch:['The crunch test','Can you hear freshness?',
   'In a potato chip study, people rated the chips crisper and fresher when researchers amplified the bite sound or its high frequencies. Here you hear two synthetic snaps made from the same waveform at different levels.',
   'Keep your volume fixed. Listen without watching the screen, choose, then repeat. Your answer is one observation. Nobody is biting an actual chip here.',['crunch'],'crunch'],
  aroma:['One cupcake, ten aromas','What if only the scent changed?',
   'The patent application I co-invented proposes changing the aroma delivered with a food. The cupcake stays the same. The game uses descriptions to stand in for aromas, so it can only ask what you expect.',
   'Choose two strawberry notes. In a tasting, I’d blind the samples and reverse the order for half the people to check for an order effect.',['aroma'],'aromas'],
  spoon:['The last spoonful','How long should a cereal stay crisp?',
   'A study compared six breakfast cereals using instruments and sensory tests after adding milk. The timer in my bowl uses a simple mathematical curve. The minutes are illustrative.',
   'Compare two bites of the same recipe. For a kitchen test, hold the amount and temperature of the milk constant, then change the wait.',['milk'],'spoonful'],
  sensors:['What the kitchen remembers','Does measuring a habit change it?',
   'We paired sensor readings with survey answers. In this study the two supported the same recommendation. I still wonder if the equipment changed where people stored the product.',
   'Imagine moving your cereal from a cupboard to the counter. What else, besides appetite, might change how often you pour it?',['sensors'],'sensors'],
  voice:['When both hands are busy','What gets lost when we ask people to stop and type?',
   'My co-authors and I explored voice feedback with parents and children evaluating packaging at home. We wanted to hear what happened while they handled the package.',
   'Try opening a snack and describing the tricky part out loud. Then compare that description with what you remember later.',['voice'],'voice'],
  trail:['Patagonia, offline','How late could one detour make you?',
   'People often underestimate how long their own tasks will take. I built this planner after dealing with late hikes and patchy service. The study offers a useful way to think about the problem.',
   'Add 45 minutes to the hike. See what shifts and what stays fixed. For the next trip, compare your estimate with the time the last similar hike took.',['hiking'],'trail'],
  market:['Mexico City market','How much is in Momo’s basket?',
   'In a study of 966 grocery shoppers, people tended to underestimate their bill before checkout. I added an option to hide the running total so you can see how you do with a much shorter shopping list.',
   'Tap Hide total, visit three stalls and guess what you’ve spent. Tap Reveal total. Were you high or low? One basket can’t tell you whether you have a consistent bias.',['costs'],'market'],
  atlas:['Momo’s Quest','Why hide the answer around the corner?',
   'The keepers ask you to recall something you saw earlier. In experiments with reading passages, practicing recall improved later memory compared with rereading. I haven’t tested that effect in Momo’s world.',
   'Read a clue, walk away and try answering from memory before returning to check.',['learning'],'momo']
 }
 const alias={ratings:'evaluation',dilemma:'sabotage',office:'sabotage','signals-demo':'signals','trail-demo':'trail',plan:'trail',aromas:'aroma',bowl:'spoon',spoonful:'spoon','atlas-2':'market','!pack':'atlas','!sundial':'monday',museum:'atlas'}
 function note(id){return notes[alias[id]||(id.startsWith('atlas-')?'atlas':id)]}
 function render(id,open=false){
  const entry=note(id)
  if(!entry)return ''
  const [,question,idea,test,refs]=entry
  const list=refs.map(key=>{
   const [kind,title,url]=sources[key]
   return '<a href="'+url+'" target="_blank" rel="noopener noreferrer"><span>'+kind+'</span>'+title+' ↗</a>'
  }).join('')
  return '<details class="evidence"'+(open?' open':'')+'><summary>'+question+'</summary><div><p>'+idea+'</p><p><b>Try it</b> '+test+'</p>'+list+'</div></details>'
 }
 return {notes,note,render}
})()
