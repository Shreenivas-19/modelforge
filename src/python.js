import {esc,button,on,toast} from './ui.js'
const models={
 linear:['linear_model','LinearRegression()'],multi:['linear_model','LinearRegression()'],poly:['linear_model','LinearRegression()'],logistic:['linear_model','LogisticRegression()'],
 tree:['tree','DecisionTreeClassifier(max_depth=3, random_state=42)'],forest:['ensemble','RandomForestClassifier(n_estimators=15, random_state=42)'],bayes:['naive_bayes','GaussianNB()'],knn:['neighbors','KNeighborsClassifier(n_neighbors=3)'],svm:['svm','SVC(kernel="linear", C=1)'],per:['linear_model','Perceptron(random_state=42)'],ann:['neural_network','MLPClassifier(hidden_layer_sizes=(6,), solver="lbfgs", max_iter=2000, random_state=42)'],
 kmeans:['cluster','KMeans(n_clusters=2, n_init=10, random_state=42)'],hier:['cluster','AgglomerativeClustering(n_clusters=2, linkage="average")'],db:['cluster','DBSCAN(eps=1.5, min_samples=2)'],pca:['decomposition','PCA(n_components=1)']
}
export function script(id){
 if(id==='q')return `# One transition in a two-state environment
Q = [[0.0, 0.0], [0.0, 0.0]]
s, action, next_s = 0, 1, 1
alpha, gamma, reward = 0.4, 0.9, 10
terminal = True
future = 0 if terminal else max(Q[next_s])
Q[s][action] += alpha * (reward + gamma * future - Q[s][action])
print(Q)`
 if(id==='cnn'||id==='rnn')return `import torch
from torch import nn
torch.manual_seed(42)
${id==='cnn'?`# One grayscale batch with four strokes
x = torch.zeros(4, 1, 8, 8)
x[:2, 0, 3, :] = 1
x[2:, 0, :, 3] = 1
y = torch.tensor([0, 0, 1, 1])
model = nn.Sequential(
    nn.Conv2d(1, 3, 3, bias=False), nn.ReLU(),
    nn.MaxPool2d(2), nn.Flatten(), nn.Linear(27, 2)
)
loss = nn.CrossEntropyLoss()(model(x), y)`:`# Batch, time, feature
x = torch.tensor([[[1.], [-1.], [1.]]])
model = nn.RNN(1, 4, batch_first=True)
readout = nn.Linear(4, 1)
states, h = model(x)
prediction = readout(states[:, -1])
loss = (prediction + 1).square().mean()`}
loss.backward()
with torch.no_grad():
    for p in ${id==='cnn'?'model.parameters()':'list(model.parameters()) + list(readout.parameters())'}:
        p -= 0.03 * p.grad.clamp(-1, 1)
print(loss.item())  # before the update`
 if(['gd','sgd','adam'].includes(id))return `# Minimize the mean of half squared errors
from math import sqrt
from random import Random
rng = Random(42)
x, m, v = 4.0, 0.0, 0.0
targets = [-1.0, 0.0, 1.0]
for t in range(1, 51):
    g = ${id==='gd'?'sum(x - y for y in targets) / len(targets)':'x - rng.choice(targets)'}
    ${id==='adam'?`m = 0.9*m + 0.1*g
    v = 0.999*v + 0.001*g*g
    step = (m/(1-0.9**t))/(sqrt(v/(1-0.999**t)) + 1e-8)
    x -= 0.1 * step`:'x -= 0.1 * g'}
print(x)`
 const [pkg,ctor]=models[id],reg=['linear','multi','poly'].includes(id),unsup=['kmeans','hier','db','pca'].includes(id)
 return `from sklearn.${pkg} import ${ctor.split('(')[0]}
${id==='poly'?'from sklearn.preprocessing import PolynomialFeatures\nfrom sklearn.pipeline import make_pipeline\n':''}
X = ${id==='multi'?'[[1,60],[2,80],[3,65],[4,90],[5,88]]':reg?'[[1],[2],[3],[4],[5]]':'[[1,1],[1,2],[2,1],[7,7],[7,8],[8,7]]'}
${unsup?'':reg?'y = [20, 35, 50, 65, 80]\n':'y = [0, 0, 0, 1, 1, 1]\n'}model = ${id==='poly'?'make_pipeline(PolynomialFeatures(2, include_bias=False), LinearRegression())':ctor}
${unsup?id==='pca'?'print(model.fit_transform(X))':'print(model.fit_predict(X))':`model.fit(X, y)
print(model.predict(${id==='multi'?'[[3, 72]]':reg?'[[6]]':'[[2, 2]]'}))`}`
}
export function python(id){
 const src=script(id)
 const annotated=esc(src).replace(/(#[^\n]*)|\b(import|from|in|for|if|else|as|with|print|True|False)\b/g,(s,c)=>c?'<i>'+s+'</i>':'<b>'+s+'</b>')
 return '<div class="row between"><h3>Python reference</h3>'+button('copyPy','Copy','copy')+'</div><p>This is a separate teaching example. The browser runs JavaScript. Run the snippet in a local Python environment to see its output.</p><pre>'+annotated+'</pre><p>'+(models[id]?'Install scikit-learn for this example. Each row of X is one sample. Fitting estimates parameters or groups. Use separate test data to judge performance.':id==='cnn'||id==='rnn'?'This example requires PyTorch. backward() accumulates derivatives. The final loop applies one clipped update.':'This example uses standard Python. Each update changes the current estimate using a new observation or gradient.')+'</p>'
}
export function bindPython(id){on('copyPy',async()=>{try{await navigator.clipboard.writeText(script(id));toast('Python copied')}catch{const r=document.createRange();r.selectNodeContents(document.querySelector('pre'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Text selected. Use Ctrl+C to copy.')}})}

