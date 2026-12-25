/* Verified account UID only; no simulated account or preview namespace. */
(function(g){
  'use strict';
  function create(apiBase) {
    var base=String(apiBase||'').replace(/\/$/,''), verifiedToken=null, verifying=null, serial=0;
    function token(){try{return g.localStorage.getItem('xolotl:token');}catch(e){return null;}}
    function request(t, method, data) {
      if (!base || !t) return Promise.reject(new Error('not authenticated'));
      return fetch(base+'/api/collection',{method:method,headers:{authorization:'Bearer '+t,'content-type':'application/json'},cache:'no-store',...(data?{body:JSON.stringify(data)}:{})})
        .then(function(r){if(!r.ok)throw new Error('collection '+r.status);return r.json();})
        .then(function(d){if(!d.ok||!Number.isSafeInteger(d.uid)||!Array.isArray(d.keys))throw new Error('invalid collection response');return d;});
    }
    var storage;
    try { storage=g.localStorage; storage.getItem('x'); } catch(e) {storage={getItem:function(){throw e;},setItem:function(){throw e;}};}
    var store=g.InkCollectCore.createStore({storage:storage,adapter:{push:function(uid,items){
      var t=token();
      if(!t||t!==verifiedToken)return Promise.reject(new Error('session changed'));
      return request(t,'POST',{uid:Number(uid),items:items}).then(function(r){
        if(String(r.uid)!==String(uid)||t!==token())throw new Error('session changed');
        return r.keys;
      });
    }}});
    function refresh(){
      var t=token();
      if(!t){verifiedToken=null;serial++;return store.setUser(null);}
      if(verifying&&t===verifying.token)return verifying.promise;
      var n=++serial;
      if(t!==verifiedToken){verifiedToken=null;store.setUser(null);}
      var p=request(t,'GET').then(function(r){
        if(n!==serial||t!==token())return;
        verifiedToken=t;
        var sync=store.setUser(String(r.uid));
        store.mergeRemote(r.keys);
        return sync;
      }).catch(function(){/* Offline or invalid auth: don't claim sync or import guest data. */})
        .finally(function(){if(verifying&&verifying.promise===p)verifying=null;});
      verifying={token:t,promise:p}; return p;
    }
    g.addEventListener('online',refresh);
    g.addEventListener('storage',function(e){
      if(e.key==='xolotl:token'||e.key===null)refresh();
      else if(e.key.indexOf('inukasa.collect.v')===0)store.refresh();
    });
    return {store:store,refresh:refresh};
  }
  g.InkCollectAccount={create:create};
})(window);
