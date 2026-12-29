const { test } = require("node:test");
const assert = require("node:assert/strict");
const UserRepository = require("../src/repositories/user.repository");
const ApplicationRepository = require("../src/repositories/application.repository");
const NotificationRepository = require("../src/repositories/notification.repository");

test("Prisma user adapter maps enum and profile into API DTO (fake client)", async () => {
  const row={ id:1,name:"Manager",email:"owner@example.test",role:"COMPANY",active:true,createdAt:new Date("2026-01-01"),
    companyProfile:{name:"Company",approvalStatus:"APPROVED"},studentProfile:null };
  const repo = new UserRepository({user:{findUnique:async()=>row,findMany:async()=>[row]}});
  const user=await repo.findById(1);
  assert.equal(user.role,"company"); assert.equal(user.status,"approved"); assert.equal(user.organization,"Company");
  assert.equal(user.createdAt,"2026-01-01T00:00:00.000Z");
  assert.equal((await repo.findAll()).length,1);
});
test("Prisma application adapter preserves match, date, and requests a transaction (fake client)", async () => {
  const rows = [{id:1,studentId:2,opportunityId:3,match:75,createdAt:new Date("2026-01-01"),status:"PENDING"}];
  let transactions=0;
  const makeApi = rows => ({
    findUnique:async ({where})=>rows.find(row=>row.id===where.id)||null,
    updateMany:async ({where,data})=>{ const row=rows.find(r=>r.id===where.id&&r.status===where.status); if(!row)return{count:0}; Object.assign(row,data);return{count:1};}
  });
  const prisma = { application:makeApi(rows), $transaction: async callback=>{
    transactions++;const copy=rows.map(x=>({...x}));const result=await callback({application:makeApi(copy)});
    rows.splice(0,rows.length,...copy);return result;
  }};
  const repo=new ApplicationRepository(prisma);
  await assert.rejects(repo.updateStatuses([1,2],"accepted"), e=>e.status===404);
  assert.equal((await repo.findById(1)).status,"pending");
  const result=await repo.updateStatus(1,"accepted");
  assert.equal(result.application.status,"accepted");assert.equal(result.application.match,75);assert.equal(result.application.date,"2026-01-01");
  assert.equal(transactions,2);
});
test("Mongo notification adapter uses string ObjectId and ownership filter (fake model)",async()=>{
  const id="1234567890abcdef12345678";
  const model={findOneAndUpdate:(where,change)=>{
    assert.deepEqual(where,{_id:id,userId:5});assert.deepEqual(change,{$set:{read:true}});
    return {lean:async()=>({_id:id,userId:5,message:"hello",read:true,createdAt:new Date("2026-01-01")})};
  }};
  const repo=new NotificationRepository(model);
  assert.equal((await repo.markAsRead(id,5)).id,id);
  assert.equal(await repo.markAsRead("invalid",5),null);
});
