import { expect } from "chai";
import hre from "hardhat";
import { JobRegistry, CandidateRegistry, Leaderboard } from "../typechain-types/index.js";

describe("Verdikt Phase 1 Contracts", function () {
  let jobRegistry: JobRegistry;
  let candidateRegistry: CandidateRegistry;
  let leaderboard: Leaderboard;
  let owner: any;
  let employer: any;
  let candidate1: any;
  let candidate2: any;

  beforeEach(async function () {
    [owner, employer, candidate1, candidate2] = await hre.ethers.getSigners();

    // Deploy JobRegistry
    const JobRegistryFactory = await hre.ethers.getContractFactory("JobRegistry");
    jobRegistry = await JobRegistryFactory.deploy() as JobRegistry;
    await jobRegistry.waitForDeployment();

    // Deploy CandidateRegistry
    const CandidateRegistryFactory = await hre.ethers.getContractFactory("CandidateRegistry");
    candidateRegistry = await CandidateRegistryFactory.deploy(await jobRegistry.getAddress()) as CandidateRegistry;
    await candidateRegistry.waitForDeployment();

    // Deploy Leaderboard
    const LeaderboardFactory = await hre.ethers.getContractFactory("Leaderboard");
    leaderboard = await LeaderboardFactory.deploy() as Leaderboard;
    await leaderboard.waitForDeployment();
  });

  describe("JobRegistry", function () {
    it("Should allow posting a job and reading its details", async function () {
      const tx = await jobRegistry.connect(employer).postJob(
        "Solidity Dev Needed",
        hre.ethers.parseEther("10"),
        "Must understand EVM internals"
      );
      await tx.wait();

      const job = await jobRegistry.getJob(1);
      expect(job.employer).to.equal(employer.address);
      expect(job.requirements).to.equal("Solidity Dev Needed");
      expect(job.tokenBudget).to.equal(hre.ethers.parseEther("10"));
      expect(job.screeningCriteria).to.equal("Must understand EVM internals");
      expect(job.status).to.equal(0); // JobStatus.Open
    });

    it("Should revert when reading non-existent job", async function () {
      await expect(jobRegistry.getJob(999)).to.be.revertedWithCustomError(
        jobRegistry,
        "JobNotFound"
      );
    });

    it("Should allow the owner to close an open job", async function () {
      await jobRegistry.connect(employer).postJob(
        "React Dev",
        0,
        "CSS"
      );

      await expect(jobRegistry.connect(candidate1).closeJob(1))
        .to.be.revertedWithCustomError(jobRegistry, "NotJobOwner");

      await expect(jobRegistry.connect(employer).closeJob(1))
        .to.emit(jobRegistry, "JobClosed")
        .withArgs(1);

      const job = await jobRegistry.getJob(1);
      expect(job.status).to.equal(1); // JobStatus.Closed

      await expect(jobRegistry.connect(employer).closeJob(1))
        .to.be.revertedWithCustomError(jobRegistry, "JobNotOpen");
    });

    it("Should correctly list open jobs", async function () {
      await jobRegistry.connect(employer).postJob("Job 1", 0, "");
      await jobRegistry.connect(employer).postJob("Job 2", 0, "");
      await jobRegistry.connect(employer).postJob("Job 3", 0, "");

      let openJobs = await jobRegistry.listOpenJobs();
      expect(openJobs.length).to.equal(3);

      await jobRegistry.connect(employer).closeJob(2);

      openJobs = await jobRegistry.listOpenJobs();
      expect(openJobs.length).to.equal(2);
      expect(openJobs[0]).to.equal(1);
      expect(openJobs[1]).to.equal(3);
    });
  });

  describe("CandidateRegistry", function () {
    it("Should allow creating a profile", async function () {
      const expHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("Google 5 years"));
      await expect(candidateRegistry.connect(candidate1).createProfile("React, Tailwind", expHash))
        .to.emit(candidateRegistry, "ProfileCreated")
        .withArgs(candidate1.address);

      const profile = await candidateRegistry.getProfile(candidate1.address);
      expect(profile.skills).to.equal("React, Tailwind");
      expect(profile.experienceHash).to.equal(expHash);
      expect(profile.exists).to.be.true;
    });

    it("Should reject duplicate profile creation", async function () {
      const expHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("Google 5 years"));
      await candidateRegistry.connect(candidate1).createProfile("React, Tailwind", expHash);

      await expect(candidateRegistry.connect(candidate1).createProfile("Angular", expHash))
        .to.be.revertedWithCustomError(candidateRegistry, "ProfileExists");
    });

    it("Should require profile to apply", async function () {
      await jobRegistry.connect(employer).postJob("Job 1", 0, "");
      await expect(candidateRegistry.connect(candidate1).applyToJob(1))
        .to.be.revertedWithCustomError(candidateRegistry, "ProfileRequired");
    });

    it("Should allow application submission and create correct status", async function () {
      await jobRegistry.connect(employer).postJob("Job 1", 0, "");
      const expHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("Google"));
      await candidateRegistry.connect(candidate1).createProfile("React", expHash);

      await expect(candidateRegistry.connect(candidate1).applyToJob(1))
        .to.emit(candidateRegistry, "ApplicationSubmitted")
        .withArgs(1, 1, candidate1.address);

      const app = await candidateRegistry.getApplication(1);
      expect(app.jobId).to.equal(1);
      expect(app.candidate).to.equal(candidate1.address);
      expect(app.status).to.equal(0); // AppStatus.Pending
    });

    it("Should reject duplicate applications", async function () {
      await jobRegistry.connect(employer).postJob("Job 1", 0, "");
      const expHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("Google"));
      await candidateRegistry.connect(candidate1).createProfile("React", expHash);

      await candidateRegistry.connect(candidate1).applyToJob(1);

      await expect(candidateRegistry.connect(candidate1).applyToJob(1))
        .to.be.revertedWithCustomError(candidateRegistry, "AlreadyApplied");
    });

    it("Should reject applications to closed jobs", async function () {
      await jobRegistry.connect(employer).postJob("Job 1", 0, "");
      await jobRegistry.connect(employer).closeJob(1);

      const expHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("Google"));
      await candidateRegistry.connect(candidate1).createProfile("React", expHash);

      await expect(candidateRegistry.connect(candidate1).applyToJob(1))
        .to.be.revertedWithCustomError(candidateRegistry, "JobNotOpen");
    });
  });

  describe("Leaderboard Access Control", function () {
    it("Should only allow screener to update reputation", async function () {
      await expect(leaderboard.connect(candidate1).updateReputation(candidate1.address, 10, false))
        .to.be.revertedWithCustomError(leaderboard, "NotScreener");
    });
  });
});
