import {sets} from './data.js'
export const categories=['Supervised','Unsupervised','Reinforcement','Deep learning','Optimization']
export const accents=['#528fff','#ad87ff','#ffae53','#36dfea','#39dba0']
const specs=[
 ['linear','Linear Regression',0,'linear-regression','marks','Estimate marks from study time.','method rate epochs',{rate:.14,epochs:40}],
 ['multi','Multiple Linear Regression',0,'multiple-linear-regression','attendance','See how two inputs tilt a prediction plane.','method rate epochs'],
 ['poly','Polynomial Regression',0,'polynomial-regression','curve','Bend a curve and watch the test error.','degree',{degree:2}],
 ['logistic','Logistic Regression',0,'logistic-regression','pass','Turn a score into a probability.','rate epochs threshold',{rate:.32}],
 ['knn','K-Nearest Neighbors',0,'knn','fruit','Let nearby examples vote on a new point.','k metric',{k:5}],
 ['tree','Decision Tree',0,'decision-tree','cricket','Grow a set of yes or no questions.','criterion depth min',{depth:4}],
 ['forest','Random Forest',0,'random-forest','mix','Combine the votes of many trees.','trees features depth min criterion'],
 ['bayes','Naive Bayes',0,'naive-bayes','fruit','Weigh the evidence for each class.',''],
 ['svm','Support Vector Machine',0,'svm','blobs','Find a boundary with a wide margin.','C epochs',{epochs:24}],
 ['kmeans','K-Means',1,'k-means','cloud','Move centres until groups settle.','k init epochs',{k:3,epochs:20}],
 ['hier','Hierarchical Clustering',1,'hierarchical-clustering','cloud','Merge points into a branching hierarchy.','linkage k',{n:18,k:3}],
 ['db','DBSCAN',1,'dbscan','moons','Grow clusters from dense neighbourhoods.','eps min',{n:120,min:4,eps:.27,noise:.07,scale:'None'}],
 ['pca','Principal Component Analysis',1,'pca','tilt','Project data onto its main directions.','k',{k:1,scale:'None'}],
 ['q','Q-Learning',2,'q-learning','','Teach an agent to navigate a maze.','size rate gamma explore epochs reward penalty bonus',{epochs:100,rate:.45}],
 ['per','Perceptron',3,'perceptron','AND','Train one neuron on a logic gate.','rate epochs',{epochs:16,scale:'None'}],
 ['ann','Artificial Neural Network',3,'neural-network','xor','Learn nonlinear patterns with hidden layers.','h1 h2 h3 activation output rate batch epochs',{epochs:65,rate:.18,n:80,noise:.08}],
 ['cnn','Convolutional Neural Network',3,'cnn','','Learn filters that recognise strokes.','pool rate epochs',{epochs:12,rate:.05,n:60,noise:.12}],
 ['rnn','Recurrent Neural Network',3,'rnn','','Remember information across a sequence.','sequence length hidden rate epochs',{epochs:18,rate:.015,n:40,noise:.03}],
 ['gd','Gradient Descent',4,'gradient-descent','','Follow the slope of a loss surface.','surface rate x y epochs',{epochs:34,rate:.16}],
 ['sgd','Stochastic Gradient Descent',4,'sgd','','Compare updates from different batch sizes.','surface rate x y epochs batch',{epochs:22,rate:.06,n:32,noise:.65}],
 ['adam','Adam Optimizer',4,'adam','','Track momentum and adaptive steps.','surface rate x y epochs beta1 beta2 epsilon',{epochs:70,rate:.12,noise:.4}]
]
export const labs=Object.fromEntries(specs.map(([id,name,cat,slug,key,idea,fields,defaults])=>[id,{id,name,cat,slug,key,idea,fields:fields.split(' ').filter(Boolean),defaults}]))
export const list=Object.values(labs),url=id=>'#lab/'+labs[id].slug
export const cluster=id=>labs[id].cat===1
export function options(id){
 return Object.keys(sets).filter(k=>{
  const type=sets[k][1]
  if(id==='multi')return ['attendance','housing'].includes(k)
  if(id==='linear'||id==='poly')return type==='reg'&&!['attendance','housing'].includes(k)
  if(cluster(id))return type!=='gate'&&!['line','curve','marks','rain','power','sales','wave'].includes(k)
  if(id==='ann')return type!=='cluster'
  if(type==='gate')return id==='per'
  return type==='class'&&(k!=='triad'||!['svm','per','logistic'].includes(id))
 })
}
export const params={
 seed:['Random seed',0,999999,1,42],n:['Samples',8,240,1,64],noise:['Noise',0,1,.01,.14],split:['Training %',55,90,1,75],scale:['Feature scaling',['None','Z-score','Min-max'],'Z-score'],
 method:['Fitting method',['Gradient descent','Least squares']],degree:['Degree',1,9,1,2],rate:['Learning rate',.00001,2,.00001,.12],epochs:['Epochs',1,180,1,50],threshold:['Threshold',.01,.99,.01,.5],
 k:['K',1,25,1,3],metric:['Distance',['Euclidean','Manhattan']],criterion:['Split criterion',['Gini','Entropy']],depth:['Maximum depth',1,7,1,4],min:['Minimum samples',2,24,1,2],trees:['Trees',1,25,1,9],features:['Features per split',1,12,1,1],
 C:['Penalty C',.01,30,.01,1],init:['Initialization',['K-Means++','Random']],linkage:['Linkage',['Average','Single','Complete']],eps:['Radius ε',.01,10,.01,.4],
 size:['Grid width',4,9,1,6],gamma:['Discount γ',0,1,.01,.94],explore:['Exploration ε',0,1,.01,.24],reward:['Goal reward',1,100,1,10],penalty:['Penalty',-50,0,1,-4],bonus:['Bonus',0,5,.01,.05],
 h1:['Hidden layer 1',1,12,1,6],h2:['Layer 2 · 0 off',0,10,1,0],h3:['Layer 3 · 0 off',0,10,1,0],activation:['Activation',['Tanh','ReLU','Sigmoid']],output:['Class output',['Sigmoid','Softmax']],batch:['Batch size',1,64,1,8],
 pool:['Pooling',['Max','Average']],sequence:['Sequence',['Alternating','Counting','Symbols','Remember first']],length:['Sequence length',2,14,1,5],hidden:['Hidden units',1,10,1,4],
 surface:['Loss function',['Bowl','Valley','Plateau','Ripples']],x:['Start x',-5,5,.01,-3.5],y:['Start y',-5,5,.01,3],beta1:['First decay β₁',0,.999,.001,.9],beta2:['Second decay β₂',0,.99999,.00001,.999],epsilon:['Stability ε',1e-9,.1,1e-9,1e-8]
}
export function schema(id,key){
 const a=params[key].slice()
 if(key==='n'){
  if(id==='hier')a[2]=65
  if(['cnn','rnn'].includes(id)){a[1]=24;a[2]=120}
 }
 if(key==='epochs'){
  if(id==='q'){a[0]='Episodes';a[2]=500}
  if(['gd','adam','svm','kmeans'].includes(id))a[0]='Iterations'
  if(['cnn','rnn'].includes(id))a[2]=45
 }
 if(key==='rate'&&['cnn','rnn'].includes(id))a[2]=.15
 if(key==='k'&&id!=='knn'){a[0]=id==='pca'?'Components':'Clusters';a[2]=id==='pca'?12:10}
 return a
}
export function fields(id){
 const a=labs[id]
 return [...a.fields,'seed',...(a.key||['sgd','adam','cnn','rnn'].includes(id)?['n','noise']:[]),...(a.key&&!cluster(id)||['cnn','rnn'].includes(id)?['split']:[]),...(a.key?['scale']:[])]
}
export function defaults(id){
 const a=labs[id]
 return {key:a.key,...Object.fromEntries(fields(id).map(k=>[k,params[k].length===2?params[k][1][0]:params[k].at(-1)])),...a.defaults}
}
